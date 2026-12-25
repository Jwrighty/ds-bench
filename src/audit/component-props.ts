import { extname } from "node:path";
import ts from "typescript";
import { mapFilesByRelativePath, resolveLocalSourceFile, type ExportedSymbol } from "./component-inventory.ts";
import type { TextFile } from "./file-system.ts";

export type ComponentProp = {
  name: string;
  type: string;
  leadingComment: string;
};

export type ComponentProps = {
  component: string;
  /** The component's own props, or `null` when no props type could be resolved from source. */
  props: ComponentProp[] | null;
};

/** How many imports/aliases to follow before giving up on a props type. */
const MAX_TYPE_HOPS = 5;

const REACT_COMPONENT_TYPES = new Set(["FC", "FunctionComponent", "VFC", "ComponentType", "ForwardRefExoticComponent"]);

export function hasTypeScriptTypes(files: TextFile[]): boolean {
  return files.some((file) => [".ts", ".tsx", ".mts", ".cts"].includes(extname(file.relativePath)));
}

/**
 * Resolves each component's own props from its declared props type: a parameter annotation,
 * an `FC<Props>`/`forwardRef<Element, Props>` type argument, or the `<Component>Props`
 * convention. Inherited props are out of scope (ADR 0004); a component whose props cannot be
 * resolved reports `null` so callers can say "not measured" instead of "no problems found".
 */
export function getComponentProps(components: ExportedSymbol[], symbols: ExportedSymbol[], files: TextFile[]): ComponentProps[] {
  const resolver = new PropsResolver(symbols, files);
  return components.map((component) => ({ component: component.name, props: resolver.resolve(component) }));
}

type TypeDeclaration = ts.InterfaceDeclaration | ts.TypeAliasDeclaration;

type ParsedModule = {
  file: TextFile;
  source: ts.SourceFile;
  types: Map<string, TypeDeclaration>;
  /** Local name -> module specifier and original name, for named type/value imports. */
  imports: Map<string, { specifier: string; name: string }>;
};

class PropsResolver {
  private readonly filesByPath: Map<string, TextFile>;
  private readonly exportedTypes: Map<string, ExportedSymbol>;
  private readonly modules = new Map<string, ParsedModule>();

  constructor(symbols: ExportedSymbol[], files: TextFile[]) {
    this.filesByPath = mapFilesByRelativePath(files);
    this.exportedTypes = new Map(symbols.filter((symbol) => symbol.kind === "type").map((symbol) => [symbol.name, symbol]));
  }

  resolve(component: ExportedSymbol): ComponentProp[] | null {
    // JavaScript sources keep their types in a sibling declaration file (`Alert.js` beside `Alert.d.ts`).
    const declarationPath = component.relativePath.replace(/\.[cm]?jsx?$/, ".d.ts");
    const parsed = this.parse(declarationPath) ?? this.parse(component.relativePath);
    const annotated = parsed ? findAnnotatedPropsType(parsed.source, component.name) : null;
    const conventional = [`${component.name}Props`, `${component.name}OwnProps`];

    if (parsed) {
      if (annotated) {
        const props = this.propsOfTypeNode(annotated, parsed, 0);
        if (props.length > 0) {
          return props;
        }
      }
      for (const name of conventional) {
        const props = this.propsOfTypeName(name, parsed, 0);
        if (props.length > 0) {
          return props;
        }
      }
    }

    for (const name of conventional) {
      const exported = this.exportedTypes.get(name);
      const declaring = exported ? this.parse(exported.relativePath) : null;
      const props = declaring ? this.propsOfTypeName(name, declaring, 0) : [];
      if (props.length > 0) {
        return props;
      }

      // A type exported with extra generics (`ButtonProps<D, P>`) often sits beside a plain `ButtonOwnProps`.
      const ownProps = declaring ? this.propsOfTypeName(`${component.name}OwnProps`, declaring, 0) : [];
      if (ownProps.length > 0) {
        return ownProps;
      }
    }

    return null;
  }

  private propsOfTypeName(name: string, module: ParsedModule, hops: number): ComponentProp[] {
    if (hops > MAX_TYPE_HOPS) {
      return [];
    }

    const declaration = module.types.get(name);
    if (declaration) {
      return ts.isInterfaceDeclaration(declaration)
        ? membersToProps(declaration.members, module.source)
        : this.propsOfTypeNode(declaration.type, module, hops + 1);
    }

    const imported = module.imports.get(name);
    if (!imported) {
      return [];
    }

    const file = resolveLocalSourceFile(module.file.relativePath, imported.specifier, this.filesByPath);
    const target = file ? this.parse(file.relativePath) : null;
    return target ? this.propsOfTypeName(imported.name, target, hops + 1) : [];
  }

  private propsOfTypeNode(node: ts.TypeNode, module: ParsedModule, hops: number): ComponentProp[] {
    if (ts.isTypeLiteralNode(node)) {
      return membersToProps(node.members, module.source);
    }
    if (ts.isParenthesizedTypeNode(node)) {
      return this.propsOfTypeNode(node.type, module, hops);
    }
    if (ts.isIntersectionTypeNode(node) || ts.isUnionTypeNode(node)) {
      const props = new Map<string, ComponentProp>();
      for (const prop of node.types.flatMap((type) => this.propsOfTypeNode(type, module, hops))) {
        // A prop repeated across union members counts as documented if any member documents it.
        const existing = props.get(prop.name);
        if (!existing || (existing.leadingComment === "" && prop.leadingComment !== "")) {
          props.set(prop.name, prop);
        }
      }
      return Array.from(props.values());
    }
    if (ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName)) {
      return this.propsOfTypeName(node.typeName.text, module, hops);
    }

    return [];
  }

  private parse(relativePath: string): ParsedModule | null {
    const cached = this.modules.get(relativePath);
    if (cached) {
      return cached;
    }

    const file = this.filesByPath.get(relativePath);
    if (!file) {
      return null;
    }

    const kind = /\.[jt]sx$|\.js$/.test(relativePath) ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
    const source = ts.createSourceFile(relativePath, file.content, ts.ScriptTarget.Latest, true, kind);
    const types: ParsedModule["types"] = new Map();
    const imports: ParsedModule["imports"] = new Map();

    for (const statement of source.statements) {
      if (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) {
        types.set(statement.name.text, statement);
      } else if (ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier)) {
        const bindings = statement.importClause?.namedBindings;
        for (const element of bindings && ts.isNamedImports(bindings) ? bindings.elements : []) {
          imports.set(element.name.text, {
            specifier: statement.moduleSpecifier.text,
            name: (element.propertyName ?? element.name).text,
          });
        }
      }
    }

    const parsed = { file, source, types, imports };
    this.modules.set(relativePath, parsed);
    return parsed;
  }
}

function findAnnotatedPropsType(source: ts.SourceFile, componentName: string): ts.TypeNode | null {
  for (const statement of source.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name?.text === componentName) {
      return statement.parameters[0]?.type ?? null;
    }

    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name) && declaration.name.text === componentName) {
          return propsTypeFromAnnotation(declaration.type) ?? propsTypeFromInitializer(declaration.initializer);
        }
      }
    }
  }

  return null;
}

function propsTypeFromAnnotation(type: ts.TypeNode | undefined): ts.TypeNode | null {
  if (!type || !ts.isTypeReferenceNode(type)) {
    return null;
  }

  const name = ts.isIdentifier(type.typeName) ? type.typeName.text : type.typeName.right.text;
  return REACT_COMPONENT_TYPES.has(name) ? (type.typeArguments?.[0] ?? null) : null;
}

/** Unwraps `forwardRef(...)`, `memo(...)`, and similar calls down to the component function. */
function propsTypeFromInitializer(initializer: ts.Expression | undefined): ts.TypeNode | null {
  if (!initializer) {
    return null;
  }
  if (ts.isArrowFunction(initializer) || ts.isFunctionExpression(initializer)) {
    return initializer.parameters[0]?.type ?? null;
  }
  if (ts.isAsExpression(initializer) || ts.isParenthesizedExpression(initializer)) {
    return propsTypeFromInitializer(initializer.expression);
  }
  if (ts.isCallExpression(initializer)) {
    const callee = initializer.expression.getText();
    if (/(?:^|\.)forwardRef$/.test(callee) && initializer.typeArguments?.[1]) {
      return initializer.typeArguments[1];
    }
    if (/(?:^|\.)memo$/.test(callee) && initializer.typeArguments?.[0]) {
      return initializer.typeArguments[0];
    }
    return propsTypeFromInitializer(initializer.arguments[0]);
  }

  return null;
}

function membersToProps(members: ts.NodeArray<ts.TypeElement>, source: ts.SourceFile): ComponentProp[] {
  return members.flatMap((member) => {
    if (!(ts.isPropertySignature(member) || ts.isMethodSignature(member)) || ts.isComputedPropertyName(member.name)) {
      return [];
    }

    return [
      {
        name: member.name.getText(source).replace(/^["']|["']$/g, ""),
        type: typeText(member, source),
        leadingComment: leadingDocComment(member, source),
      },
    ];
  });
}

/** A method signature is written out as the function type it is shorthand for, parameters included. */
function typeText(member: ts.PropertySignature | ts.MethodSignature, source: ts.SourceFile): string {
  const type = member.type?.getText(source) ?? "";
  return ts.isMethodSignature(member) ? `(${member.parameters.map((parameter) => parameter.getText(source)).join(", ")}) => ${type}` : type;
}

function leadingDocComment(member: ts.Node, source: ts.SourceFile): string {
  const position = member.getFullStart();
  // TypeScript calls a comment on the same line as the previous token "trailing", even when it
  // introduces this member: `{ /** Visual weight. */ variant: string }`.
  const sameLine = (ts.getTrailingCommentRanges(source.text, position) ?? []).filter(
    (range) => !source.text.slice(range.end, member.getStart(source)).includes("\n"),
  );
  const ranges = [...sameLine, ...(ts.getLeadingCommentRanges(source.text, position) ?? [])];
  return ranges.map((range) => source.text.slice(range.pos, range.end)).filter((comment) => comment.startsWith("/**")).at(-1) ?? "";
}
