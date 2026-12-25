import { extname } from "node:path";
import ts from "typescript";
import { resolveLocalSourceFile } from "./component-inventory.ts";
import { SOURCE_EXTENSIONS, type TextFile } from "./file-system.ts";

export type ModuleExports = {
  /** Exported names, with `default` for the default export. */
  names: Set<string>;
  /** False when something the checkout cannot show (CommonJS, an external `export *`) may add names. */
  complete: boolean;
};

/** Reads what modules export, so an import can be shown to be broken rather than guessed at. */
export function createModuleExportsReader(filesByPath: Map<string, TextFile>): (file: TextFile) => ModuleExports {
  const cache = new Map<TextFile, ModuleExports>();

  function read(file: TextFile, visited: Set<TextFile>): ModuleExports {
    const cached = cache.get(file);
    if (cached) {
      return cached;
    }
    if (visited.has(file)) {
      return { names: new Set(), complete: true };
    }

    const isEntry = visited.size === 0;
    visited.add(file);
    const result = readModule(file, visited);
    // A module met inside a cycle has only a partial view, so cache just the one that was asked for.
    if (isEntry) {
      cache.set(file, result);
    }
    return result;
  }

  function readModule(file: TextFile, visited: Set<TextFile>): ModuleExports {
    const names = new Set<string>();
    if (!SOURCE_EXTENSIONS.has(extname(file.relativePath))) {
      return { names, complete: false };
    }

    let complete = !/\bmodule\.exports\b|\bexports\.[A-Za-z_$]|\bexports\[/.test(file.content);
    const kind = /\.(?:[jt]sx|[cm]?js)$/.test(file.relativePath) ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
    const source = ts.createSourceFile(file.relativePath, file.content, ts.ScriptTarget.Latest, false, kind);

    for (const statement of source.statements) {
      if (ts.isExportAssignment(statement)) {
        names.add("default");
        complete &&= !statement.isExportEquals;
      } else if (ts.isExportDeclaration(statement)) {
        const clause = statement.exportClause;
        if (clause && ts.isNamedExports(clause)) {
          clause.elements.forEach((element) => names.add(element.name.text));
        } else if (clause) {
          names.add(clause.name.text);
        } else {
          const specifier = statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier) ? statement.moduleSpecifier.text : "";
          const target = resolveLocalSourceFile(file.relativePath, specifier, filesByPath);
          const forwarded = target ? read(target, visited) : { names: new Set<string>(), complete: false };
          forwarded.names.forEach((name) => name !== "default" && names.add(name));
          complete &&= forwarded.complete;
        }
      } else if (hasModifier(statement, ts.SyntaxKind.ExportKeyword)) {
        if (hasModifier(statement, ts.SyntaxKind.DefaultKeyword)) {
          names.add("default");
        } else if (ts.isVariableStatement(statement)) {
          statement.declarationList.declarations.forEach((declaration) => addBindingNames(declaration.name, names));
        } else if ("name" in statement && statement.name && ts.isIdentifier(statement.name as ts.Node)) {
          names.add((statement.name as ts.Identifier).text);
        }
      }
    }

    return { names, complete };
  }

  return (file) => read(file, new Set());
}

function hasModifier(statement: ts.Statement, kind: ts.SyntaxKind): boolean {
  return ts.canHaveModifiers(statement) && (ts.getModifiers(statement)?.some((modifier) => modifier.kind === kind) ?? false);
}

function addBindingNames(binding: ts.BindingName, names: Set<string>): void {
  if (ts.isIdentifier(binding)) {
    names.add(binding.text);
    return;
  }
  for (const element of binding.elements) {
    if (ts.isBindingElement(element)) {
      addBindingNames(element.name, names);
    }
  }
}
