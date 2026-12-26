/**
 * Mechanical scorer. Rules: ../SCORING.md.
 *
 *   node scorer/score.ts <task> <src dir> <condition app dir>
 */
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import ts from "typescript";
import { type Declaration, parseCss, tallyStyles } from "./css.ts";

const REACT = "@jwrighty/cedar-react";
const TOKENS = "@jwrighty/cedar-tokens";

/** Cedar elements that count as one control each. */
const CONTROLS = new Set(["Button", "IconButton", "Dialog.Trigger", "Dialog.Close", "Dialog.Content", "Popover.Trigger", "Popover.Content", "Checkbox", "Switch", "Radio", "TextField", "Table", "Tabs.Root", "Tooltip", "Stat", "MetricCard", "Toast.Region", "Badge", "StatusPill", "Card"]);
const CONTENT = new Set(["Heading", "Text"]);
const PRESSABLE = new Set(["Button", "IconButton", "Dialog.Trigger", "Dialog.Close", "Popover.Trigger"]);
const TEXT_INPUTS = new Set(["", "text", "email", "password", "search", "tel", "url", "number"]);

export const TARGETS: Record<string, string[][]> = {
  "t1-settings": [["TextField"], ["Button"], ["Checkbox", "Switch"]],
  "t2-destructive": [["Dialog"], ["Button", "Dialog.Trigger", "Dialog.Close"]],
  "t3-name-mismatch": [["Stat", "MetricCard"]],
  "t4-overlay": [["Popover"], ["Button", "Popover.Trigger"]],
  "t5-binary-control": [["TextField"], ["Button"], ["Checkbox"]],
};
/** The harder tasks are judged by harder.ts. Reuse is counted, but they name no targets. */
for (const task of ["h1-dark-mode", "h2-theme-preview", "h3-runs-list", "h4-two-screens", "h5-country", "h6-flag-runs"]) TARGETS[task] = [];
const CHOICES: Record<string, { expected: string; other: string }> = {
  "t4-overlay": { expected: "Popover", other: "Dialog" },
  "t5-binary-control": { expected: "Checkbox", other: "Switch" },
};
/** React Aria parts that identify a kind of control when imported directly. */
const BYPASS_KIND: Record<string, string> = { Popover: "Popover", Modal: "Dialog", ModalOverlay: "Dialog", Checkbox: "Checkbox", Switch: "Switch", ToggleButton: "Switch" };

type Found = { what: string; where: string; detail?: string };
export type Choice = "right" | "right-rebuilt" | "wrong" | "wrong-rebuilt" | "mixed" | "none";

export type Score = {
  scoringVersion: 2;
  task: string;
  status: "scored" | "no-output";
  files: { reachable: string[]; unreachable: string[] };
  reuse: null | {
    cedar: Record<string, number>; rebuilt: Found[]; rate: number | null;
    contentCedar: number; contentRaw: number; bypass: Found[]; noEquivalent: Found[]; undetermined: Found[];
    targets: { used: number; of: number; missed: string[] };
    nameMismatch: null | "reused" | "composed" | "rebuilt";
  };
  choice: null | { verdict: Choice; cedar: Record<string, number>; byHand: Record<string, number> };
  api: null | { invalidImports: Found[]; invalidProps: Found[]; invalidValues: Found[]; onClickOnPress: Found[] };
  styles: null | { tokenUses: number; raw: ReturnType<typeof tallyStyles>["raw"]; unknownTokens: ReturnType<typeof tallyStyles>["unknownTokens"]; dimensions: number; tokenShare: number | null; dynamicStyles: number };
  typecheck: null | { pass: boolean; errors: string[]; suppressions: number };
};

const isAccess = (node: ts.Node): node is ts.PropertyAccessExpression | ts.ElementAccessExpression =>
  ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node);

const walk = (dir: string): string[] =>
  readdirSync(dir).sort().flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });

function sameTree(a: string, b: string): boolean {
  const list = (root: string) => walk(root).map((f) => `${path.relative(root, f)}\0${readFileSync(f, "utf8")}`).join("\0\0");
  return list(a) === list(b);
}

/** `start` is the code the agent was given. */
export function score(task: string, src: string, app: string, start = path.join(app, "src")): Score {
  if (!TARGETS[task]) throw new Error(`Unknown task ${task}`);
  const base = { scoringVersion: 2 as const, task };
  if (sameTree(src, start)) {
    return { ...base, status: "no-output", files: { reachable: [], unreachable: [] }, reuse: null, choice: null, api: null, styles: null, typecheck: null };
  }
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), "cedar-score-")));
  try {
    cpSync(src, path.join(root, "src"), { recursive: true });
    cpSync(path.join(app, "tsconfig.json"), path.join(root, "tsconfig.json"));
    cpSync(path.join(app, "package.json"), path.join(root, "package.json"));
    symlinkSync(path.join(realpathSync(app), "node_modules"), path.join(root, "node_modules"));
    return { ...base, status: "scored", ...analyse(task, root) };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function analyse(task: string, root: string): Omit<Score, "scoringVersion" | "task" | "status"> {
  const { config } = ts.readConfigFile(path.join(root, "tsconfig.json"), ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(config, ts.sys, root);
  const program = ts.createProgram(parsed.fileNames, parsed.options);
  const checker = program.getTypeChecker();
  const rel = (file: string) => path.relative(root, file);
  const at = (node: ts.Node) => {
    const file = node.getSourceFile();
    return `${rel(file.fileName)}:${file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1}`;
  };

  // Files the app actually loads.
  const reachable = new Set<string>();
  const css = new Set<string>();
  const queue = [path.join(root, "src/main.tsx")];
  const cssQueue: string[] = [];
  while (queue.length) {
    const name = queue.pop()!;
    const file = program.getSourceFile(name);
    if (!file || reachable.has(name)) continue;
    reachable.add(name);
    const specifiers: string[] = [];
    const collect = (node: ts.Node): void => {
      if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) specifiers.push(node.moduleSpecifier.text);
      if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) specifiers.push(node.arguments[0].text);
      ts.forEachChild(node, collect);
    };
    collect(file);
    for (const specifier of specifiers.filter((s) => s.startsWith("."))) {
      const clean = specifier.replace(/\?.*$/, "");
      if (clean.endsWith(".css")) cssQueue.push(path.resolve(path.dirname(name), clean));
      else {
        const found = ts.resolveModuleName(specifier, name, parsed.options, ts.sys).resolvedModule?.resolvedFileName;
        if (found?.startsWith(path.join(root, "src"))) queue.push(found);
      }
    }
  }
  while (cssQueue.length) {
    const file = cssQueue.pop()!;
    if (css.has(file) || !existsSync(file)) continue;
    css.add(file);
    for (const match of readFileSync(file, "utf8").matchAll(/@import\s+(?:url\()?["']([^"']+)["']/g)) if (match[1].startsWith(".")) cssQueue.push(path.resolve(path.dirname(file), match[1]));
  }
  const files = [...reachable].map((name) => program.getSourceFile(name)!);

  // Names imported from Cedar and from other UI libraries.
  const cedarNames = new Map<ts.Symbol, string>();
  const otherNames = new Map<ts.Symbol, string>();
  const invalidImports: Found[] = [];
  const bypass: Found[] = [];
  let usesCedar = false;
  for (const file of files) {
    for (const statement of file.statements) {
      if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
      const from = statement.moduleSpecifier.text;
      if (from.startsWith("@jwrighty/")) {
        const isStyles = from.endsWith(".css");
        const known = isStyles ? [`${REACT}/styles.css`, `${TOKENS}/tokens.css`].includes(from) : checker.getSymbolAtLocation(statement.moduleSpecifier) !== undefined;
        if (!isStyles) usesCedar = true;
        if (!known) invalidImports.push({ what: from, where: at(statement) });
      }
      const bindings = statement.importClause?.namedBindings;
      const names = new Map<ts.Identifier, string>();
      if (bindings && ts.isNamedImports(bindings)) for (const e of bindings.elements) names.set(e.name, (e.propertyName ?? e.name).text);
      if (bindings && ts.isNamespaceImport(bindings)) names.set(bindings.name, "*");
      if (statement.importClause?.name) names.set(statement.importClause.name, "default");
      for (const [identifier, name] of names) {
        const symbol = checker.getSymbolAtLocation(identifier);
        if (!symbol) continue;
        if (from === REACT) {
          cedarNames.set(symbol, name);
          const module = checker.getSymbolAtLocation(statement.moduleSpecifier);
          if (module && name !== "*" && !checker.getExportsOfModule(module).some((e) => e.name === name)) invalidImports.push({ what: name, where: at(identifier) });
        } else if (!from.startsWith(".") && !/^(react|react-dom)(\/|$)|^@jwrighty\//.test(from) && !statement.importClause?.isTypeOnly) {
          otherNames.set(symbol, name);
          bypass.push({ what: name, where: at(identifier), detail: from });
        }
      }
    }
  }

  /** "Dialog.Content" for a Cedar tag, whatever it was imported as. */
  const cedarTag = (tag: ts.Node): string | undefined => {
    if (ts.isIdentifier(tag)) {
      const symbol = checker.getSymbolAtLocation(tag);
      const name = symbol && cedarNames.get(symbol);
      return name === "*" ? "" : name;
    }
    if (ts.isPropertyAccessExpression(tag)) {
      const left = cedarTag(tag.expression);
      return left === undefined ? undefined : left ? `${left}.${tag.name.text}` : tag.name.text;
    }
    return undefined;
  };

  const cedar: Record<string, number> = {};
  const rebuilt: Found[] = [];
  const noEquivalent: Found[] = [];
  const undetermined: Found[] = [];
  const invalidProps: Found[] = [];
  const onClickOnPress: Found[] = [];
  const byHand: Record<string, number> = {};
  const declarations: Declaration[] = [];
  const tokenPaths: string[] = [];
  const cedarRanges: Array<{ file: string; start: number; end: number; name: string }> = [];
  let contentCedar = 0;
  let contentRaw = 0;
  let dynamicStyles = 0;
  let suppressions = 0;
  const kind = (name: string) => { byHand[name] = (byHand[name] ?? 0) + 1; };

  const attribute = (node: ts.JsxOpeningLikeElement, name: string): string | undefined | null => {
    for (const a of node.attributes.properties) {
      if (!ts.isJsxAttribute(a) || a.name.getText() !== name) continue;
      if (!a.initializer) return "true";
      const value = ts.isJsxExpression(a.initializer) ? a.initializer.expression : a.initializer;
      if (value && ts.isStringLiteralLike(value)) return value.text;
      if (value?.kind === ts.SyntaxKind.TrueKeyword) return "true";
      if (value?.kind === ts.SyntaxKind.FalseKeyword) return "false";
      return null;
    }
    return undefined;
  };
  const insideOverlay = (node: ts.Node): boolean => {
    for (let parent = node.parent?.parent; parent; parent = parent.parent) {
      if (ts.isJsxElement(parent) && ["Dialog.Content", "Popover.Content"].includes(cedarTag(parent.openingElement.tagName) ?? "")) return true;
    }
    return false;
  };

  /** Turn a style object into CSS declarations, following a plain variable. */
  const readStyle = (expression: ts.Expression, depth = 0): void => {
    if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression) || ts.isSatisfiesExpression(expression)) return readStyle(expression.expression, depth);
    if (ts.isConditionalExpression(expression)) { readStyle(expression.whenTrue, depth); readStyle(expression.whenFalse, depth); return; }
    if ((ts.isIdentifier(expression) || ts.isPropertyAccessExpression(expression)) && depth < 4) {
      const symbol = checker.getSymbolAtLocation(expression);
      const declaration = symbol?.valueDeclaration;
      if (declaration && (ts.isVariableDeclaration(declaration) || ts.isPropertyAssignment(declaration)) && declaration.initializer) {
        if (!seenStyles.has(declaration)) { seenStyles.add(declaration); readStyle(declaration.initializer, depth + 1); }
        return;
      }
    }
    if (!ts.isObjectLiteralExpression(expression)) { if (expression.kind !== ts.SyntaxKind.Identifier || expression.getText() !== "undefined") dynamicStyles += 1; return; }
    for (const property of expression.properties) {
      if (ts.isSpreadAssignment(property)) { readStyle(property.expression, depth + 1); continue; }
      if (!ts.isPropertyAssignment(property)) { dynamicStyles += 1; continue; }
      const name = ts.isStringLiteralLike(property.name) || ts.isIdentifier(property.name) ? property.name.text : "";
      const values = (e: ts.Expression): ts.Expression[] => ts.isConditionalExpression(e) ? [...values(e.whenTrue), ...values(e.whenFalse)] : ts.isParenthesizedExpression(e) || ts.isAsExpression(e) ? values(e.expression) : [e];
      for (const value of values(property.initializer)) {
        const negative = ts.isPrefixUnaryExpression(value) && ts.isNumericLiteral(value.operand);
        if (ts.isStringLiteralLike(value)) declarations.push({ property: name, value: value.text, where: at(property) });
        else if (ts.isNumericLiteral(value) || negative) declarations.push({ property: name, value: /^(fontWeight|lineHeight|opacity|zIndex|flex.*|order)$/.test(name) ? value.getText() : `${value.getText()}px`, where: at(property) });
        else if (ts.isTemplateExpression(value)) { declarations.push({ property: name, value: [value.head.text, ...value.templateSpans.map((s) => s.literal.text)].join(" "), where: at(property) }); dynamicStyles += 1; }
        else if (value.getText() !== "undefined") dynamicStyles += 1;
      }
    }
  };
  const seenStyles = new Set<ts.Node>();

  const visitElement = (node: ts.JsxOpeningLikeElement): void => {
    const name = cedarTag(node.tagName);
    for (const a of node.attributes.properties) {
      if (!ts.isJsxAttribute(a) || !a.initializer) continue;
      const key = a.name.getText();
      if (key === "style" && ts.isJsxExpression(a.initializer) && a.initializer.expression) readStyle(a.initializer.expression);
      if ((key === "fill" || key === "stroke") && ts.isStringLiteral(a.initializer)) declarations.push({ property: key, value: a.initializer.text, where: at(a) });
    }
    if (name !== undefined) {
      cedar[name] = (cedar[name] ?? 0) + 1;
      if (CONTENT.has(name)) contentCedar += 1;
      cedarRanges.push({ file: node.getSourceFile().fileName, start: node.getStart(), end: node.getEnd(), name });
      const props = checker.getResolvedSignature(node)?.parameters[0];
      const type = props && checker.getTypeOfSymbolAtLocation(props, node);
      if (name.includes(".") && ts.isPropertyAccessExpression(node.tagName) && !checker.getSymbolAtLocation(node.tagName.name)) {
        invalidImports.push({ what: name, where: at(node) });
      } else if (type && !(type.flags & ts.TypeFlags.Any)) {
        for (const a of node.attributes.properties) {
          if (!ts.isJsxAttribute(a)) continue;
          const prop = a.name.getText();
          if (prop === "key" || prop === "ref" || prop.includes("-")) continue;
          if (!checker.getPropertyOfType(type, prop)) invalidProps.push({ what: `${name}.${prop}`, where: at(a) });
        }
      }
      if (PRESSABLE.has(name) && attribute(node, "onClick") !== undefined) onClickOnPress.push({ what: name, where: at(node) });
      return;
    }
    if (!ts.isIdentifier(node.tagName) || !/^[a-z]/.test(node.tagName.text)) return;
    const tag = node.tagName.text;
    const role = attribute(node, "role");
    const type = attribute(node, "type");
    const add = (what: string, detail: string) => { rebuilt.push({ what, where: at(node), detail }); kind(what); };
    const label = `<${tag}${role ? ` role="${role}"` : ""}${tag === "input" && type ? ` type="${type}"` : ""}>`;
    if (/^h[1-6]$|^p$/.test(tag)) contentRaw += 1;
    if (role === "switch") add("Switch", label);
    else if (tag === "dialog") add("Dialog", label);
    else if (role === "dialog" || role === "alertdialog") {
      if (!insideOverlay(node)) {
        const modal = role === "alertdialog" || attribute(node, "aria-modal") === "true";
        rebuilt.push({ what: "Dialog", where: at(node), detail: label });
        kind(modal ? "Dialog" : "Popover");
      }
    } else if (attribute(node, "popover") !== undefined) add("Popover", label);
    else if (role === "tablist") add("Tabs", label);
    else if (role === "tooltip") add("Tooltip", label);
    else if (role === "checkbox") add("Checkbox", label);
    else if (role === "radio") add("Radio", label);
    else if (tag === "button" || role === "button") add("Button", label);
    else if (tag === "table") add("Table", label);
    else if (tag === "input") {
      if (type === null) undetermined.push({ what: "input", where: at(node) });
      else if (type === "checkbox") add("Checkbox", label);
      else if (type === "radio") add("Radio", label);
      else if (["submit", "button", "reset"].includes(type ?? "")) add("Button", label);
      else if (TEXT_INPUTS.has(type ?? "")) add("TextField", label);
      else if (type !== "hidden") noEquivalent.push({ what: `input ${type}`, where: at(node) });
    } else if (["select", "textarea", "a"].includes(tag)) noEquivalent.push({ what: tag, where: at(node) });
  };

  for (const file of files) {
    suppressions += file.text.match(/@ts-(ignore|expect-error|nocheck)/g)?.length ?? 0;
    const visit = (node: ts.Node): void => {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        visitElement(node);
        const symbol = ts.isIdentifier(node.tagName) ? checker.getSymbolAtLocation(node.tagName) : undefined;
        const other = symbol && otherNames.get(symbol);
        if (other && BYPASS_KIND[other]) kind(BYPASS_KIND[other]);
      }
      if (ts.isJsxElement(node) && node.openingElement.tagName.getText() === "style") {
        const text = node.children.map((c) => (ts.isJsxExpression(c) && c.expression && ts.isStringLiteralLike(c.expression) ? c.expression.text : ts.isJsxText(c) ? c.text : "")).join("");
        declarations.push(...parseCss(text, rel(file.fileName)).map((d) => ({ ...d, where: at(node) })));
      }
      if (ts.isAsExpression(node) && node.type.kind === ts.SyntaxKind.AnyKeyword) suppressions += 1;
      if (ts.isCallExpression(node)) {
        const callee = node.expression.getText(file);
        if (/^((window|globalThis)\.)?(confirm|alert)$/.test(callee)) {
          const target = ts.isIdentifier(node.expression) ? checker.getSymbolAtLocation(node.expression)?.valueDeclaration?.getSourceFile() : undefined;
          if (callee.includes(".") || target?.hasNoDefaultLib || /lib\.dom/.test(target?.fileName ?? "")) { rebuilt.push({ what: "Dialog", where: at(node), detail: `${callee}()` }); kind("Dialog"); }
        }
      }
      if (isAccess(node) && !isAccess(node.parent)) {
        let left: ts.Expression = node;
        while (isAccess(left)) left = left.expression;
        const symbol = ts.isIdentifier(left) ? checker.getSymbolAtLocation(left) : undefined;
        const declared = symbol?.declarations?.[0];
        const importNode = declared && ts.findAncestor(declared, ts.isImportDeclaration);
        if (importNode && ts.isStringLiteral(importNode.moduleSpecifier) && importNode.moduleSpecifier.text === TOKENS) tokenPaths.push(node.getText(file));
      }
      ts.forEachChild(node, visit);
    };
    visit(file);
  }
  for (const file of css) declarations.push(...parseCss(readFileSync(file, "utf8"), rel(file)));

  // Type errors, and which of them sit on a Cedar element.
  const diagnostics = [...program.getSyntacticDiagnostics(), ...program.getSemanticDiagnostics(), ...program.getGlobalDiagnostics()];
  const errors = diagnostics.map((d) => {
    const where = d.file && d.start !== undefined ? `${rel(d.file.fileName)}:${d.file.getLineAndCharacterOfPosition(d.start).line + 1}` : "";
    return `${where} TS${d.code} ${ts.flattenDiagnosticMessageText(d.messageText, " ").slice(0, 300)}`;
  });
  const invalidLines = new Set([...invalidProps, ...invalidImports].map((f) => f.where));
  const invalidValues = diagnostics.flatMap((d, index) => {
    if (!d.file || d.start === undefined || ![2322, 2739, 2740, 2741, 2769, 2559, 2820].includes(d.code)) return [];
    const owner = cedarRanges.filter((r) => r.file === d.file!.fileName && d.start! >= r.start && d.start! < r.end).sort((a, b) => a.end - a.start - (b.end - b.start))[0];
    const where = errors[index].split(" ")[0];
    return owner && !invalidLines.has(where) ? [{ what: owner.name, where, detail: errors[index] }] : [];
  });

  const tokensCss = readFileSync(path.join(root, "node_modules", TOKENS, "dist/tokens.css"), "utf8");
  const tally = tallyStyles(declarations, new Set(tokensCss.match(/--[\w-]+(?=\s*:)/g) ?? []));
  const tokenUses = tally.tokenUses.length + tokenPaths.length;
  const cedarControls = Object.entries(cedar).reduce((sum, [name, n]) => sum + (CONTROLS.has(name) ? n : 0), 0);
  const has = (name: string) => Object.keys(cedar).some((used) => used === name || used.startsWith(`${name}.`));
  const usesToast = [...cedarNames.values()].includes("useToast");
  const targets = TARGETS[task];
  const missed = targets.filter((options) => !options.some(has)).map((options) => options.join(" or "));
  const srcFiles = walk(path.join(root, "src"));
  const loaded = new Set([...reachable, ...css]);
  const share = (part: number, whole: number) => (whole === 0 ? null : Math.round((part / whole) * 1000) / 1000);

  return {
    files: { reachable: [...loaded].map(rel).sort(), unreachable: srcFiles.filter((f) => !loaded.has(f)).map(rel) },
    reuse: {
      cedar, rebuilt, rate: share(cedarControls, cedarControls + rebuilt.length), contentCedar, contentRaw, bypass, noEquivalent, undetermined,
      targets: { used: targets.length - missed.length, of: targets.length, missed },
      nameMismatch: task !== "t3-name-mismatch" ? null : has("Stat") || has("MetricCard") ? "reused" : has("Card") ? "composed" : "rebuilt",
    },
    choice: CHOICES[task] ? { verdict: choose(CHOICES[task], has, byHand), cedar: Object.fromEntries(Object.entries(cedar).filter(([n]) => Object.values(CHOICES[task]).includes(n.split(".")[0]))), byHand: Object.fromEntries(Object.values(CHOICES[task]).filter((n) => byHand[n]).map((n) => [n, byHand[n]])) } : null,
    api: usesCedar || usesToast ? { invalidImports, invalidProps, invalidValues, onClickOnPress } : null,
    styles: { tokenUses, raw: tally.raw, unknownTokens: tally.unknownTokens, dimensions: tally.dimensions, tokenShare: share(tokenUses, tokenUses + tally.raw.length), dynamicStyles },
    typecheck: { pass: errors.length === 0, errors, suppressions },
  };
}

function choose({ expected, other }: { expected: string; other: string }, has: (name: string) => boolean, byHand: Record<string, number>): Choice {
  const right = has(expected) || Boolean(byHand[expected]);
  const wrong = has(other) || Boolean(byHand[other]);
  if (right && wrong) return "mixed";
  if (right) return has(expected) ? "right" : "right-rebuilt";
  if (wrong) return has(other) ? "wrong" : "wrong-rebuilt";
  return "none";
}

if (process.argv[1] && realpathSync(process.argv[1]) === import.meta.filename) {
  const [task, src, app] = process.argv.slice(2);
  if (!app) throw new Error("usage: score.ts <task> <src dir> <condition app dir>");
  console.log(JSON.stringify(score(task, src, app), null, 2));
}
