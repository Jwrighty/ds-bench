import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { spawnSync } from "node:child_process";
import { createAuditContext } from "../src/audit/audit-context.ts";
import { CHECK_REGISTRY } from "../src/audit/checks/registry.ts";
import { selectPublicPackage } from "../src/audit/component-inventory.ts";
import { listTextFiles, type TextFile } from "../src/audit/file-system.ts";
import type { AuditContext, CheckResult } from "../src/audit/types.ts";

// Each case is a layout met while auditing public design systems, reduced to the smallest
// tree that once produced a wrong answer.

const PACKAGE = JSON.stringify({ name: "@acme/ui", exports: { ".": "./src/index.ts" } });
const BUTTON = "export function Button() { return null; }";

function context(tree: Record<string, string>): AuditContext {
  return createAuditContext(toFiles(tree), "/repo");
}

function toFiles(tree: Record<string, string>): TextFile[] {
  return Object.entries(tree).map(([relativePath, content]) => ({ path: `/repo/${relativePath}`, relativePath, content }));
}

function run(checkId: string, tree: Record<string, string>): CheckResult {
  const check = CHECK_REGISTRY.find((candidate) => candidate.id === checkId);
  assert.ok(check, `unknown check ${checkId}`);
  return check.run(context(tree)) as CheckResult;
}

function withTempTree(build: (root: string) => void, use: (root: string) => void): void {
  const root = mkdtempSync(join(tmpdir(), "ds-bench-"));
  try {
    build(root);
    use(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

describe("file discovery", () => {
  it("survives dangling symlinks and never follows one out of the target", () => {
    withTempTree(
      (root) => {
        const target = join(root, "repo");
        mkdirSync(target);
        writeFileSync(join(root, "secret.md"), "outside");
        writeFileSync(join(target, "AGENTS.md"), "inside");
        symlinkSync("AGENTS.md", join(target, "CLAUDE.md"));
        symlinkSync("missing.md", join(target, "dangling.md"));
        symlinkSync(join(root, "secret.md"), join(target, "escape.md"));
      },
      (root) => {
        const names = listTextFiles(join(root, "repo")).map((file) => file.relativePath);
        assert.deepEqual(names.sort(), ["AGENTS.md", "CLAUDE.md"]);
      },
    );
  });
});

describe("component inventory", () => {
  it("follows default, namespace, and type-only re-exports", () => {
    const { components } = context({
      "package.json": PACKAGE,
      "src/index.ts": [
        'export { default as Button, type ButtonProps } from "./button";',
        'export { default as Card } from "./card";',
        'export * as Dialog from "./dialog";',
      ].join("\n"),
      "src/button.tsx": "type ButtonProps = { size?: string };\nconst InternalButton = () => null;\nexport default InternalButton;\nexport type { ButtonProps };",
      "src/card.tsx": "export default function Card() { return null; }",
      "src/dialog.tsx": "export function Root() { return null; }",
    });

    assert.deepEqual(components, ["Button", "Card", "Dialog"]);
  });

  it("resolves ESM-style .js specifiers to TypeScript sources", () => {
    const { components } = context({
      "package.json": PACKAGE,
      "src/index.ts": 'export * from "./Button.js";',
      "src/Button.tsx": BUTTON,
    });

    assert.deepEqual(components, ["Button"]);
  });

  it("follows re-exports into sibling workspace packages", () => {
    const { components, publicPackage } = context({
      "packages/ui/package.json": JSON.stringify({ name: "@acme/ui", exports: { ".": "./src/index.ts" } }),
      "packages/ui/src/index.ts": 'export { Button, Card } from "@acme/button";',
      "packages/button/package.json": JSON.stringify({ name: "@acme/button", private: true, exports: { ".": "./src/index.ts" } }),
      "packages/button/src/index.ts": `${BUTTON}\nexport function Card() { return null; }`,
    });

    assert.equal(publicPackage?.name, "@acme/ui");
    assert.deepEqual(components, ["Button", "Card"]);
  });

  it("prefers the component library over a larger icon package, and honours an explicit choice", () => {
    const icons = Array.from({ length: 5 }, (_, index) => `export function Icon${index}() { return null; }`).join("\n");
    const files = toFiles({
      "packages/icons/package.json": JSON.stringify({ name: "@acme/icons", exports: { ".": "./src/index.ts" } }),
      "packages/icons/src/index.ts": icons,
      "packages/ui/package.json": JSON.stringify({ name: "@acme/ui", exports: { ".": "./src/index.ts" } }),
      "packages/ui/src/index.ts": BUTTON,
    });

    assert.equal(createAuditContext(files, "/repo").publicPackage?.name, "@acme/ui");
    selectPublicPackage(files, "@acme/icons");
    assert.equal(createAuditContext(files, "/repo").publicPackage?.name, "@acme/icons");
    selectPublicPackage(files, "@acme/nope");
    assert.throws(() => createAuditContext(files, "/repo").components, /@acme\/nope was not found.*@acme\/ui/);
  });

  it("refuses an explicitly chosen package whose entry point has no source", () => {
    const files = toFiles({
      "packages/ui/package.json": JSON.stringify({ name: "ui", main: "dist/index.js" }),
      "packages/other/package.json": JSON.stringify({ name: "other", exports: { ".": "./src/index.ts" } }),
      "packages/other/src/index.ts": "export function Other() { return null; }",
    });
    selectPublicPackage(files, "ui");
    assert.throws(() => createAuditContext(files, "/repo").components, /entry point of ui/);
  });

  it("never fills in a package's missing entry point from its siblings", () => {
    const { components, publicPackage } = context({
      "packages/ui/package.json": JSON.stringify({ name: "ui", main: "dist/index.js" }),
      "packages/ui/lib/Button.ts": BUTTON,
      "packages/tools/package.json": JSON.stringify({ name: "tools", main: "dist/index.js" }),
      "packages/tools/lib/Panel.ts": "export function Panel() { return null; }",
    });
    assert.deepEqual(components, publicPackage?.name === "ui" ? ["Button"] : ["Panel"]);
  });

  it("does not credit a package with components from packages nested inside it", () => {
    const missingEntry = (name: string) => JSON.stringify({ name, main: "dist/index.js" });
    const nested = {
      "packages/tools/package.json": missingEntry("tools"),
      "packages/tools/lib/Panel.ts": "export function Panel() { return null; }",
    };
    const root = context({ "package.json": missingEntry("ui"), ...nested });
    assert.equal(root.publicPackage?.name, "ui");
    assert.deepEqual(root.components, []);
    assert.deepEqual(context({ "package.json": missingEntry("ui"), "lib/Button.ts": BUTTON, ...nested }).components, ["Button"]);
    // An unnamed package.json only sets module options for its folder; the files still belong to the package around it.
    assert.deepEqual(
      context({ "package.json": missingEntry("ui"), "esm/package.json": '{ "type": "module" }', "esm/Button.ts": BUTTON }).components,
      ["Button"],
    );
    assert.deepEqual(context({ "lib/Button.ts": BUTTON }).components, ["Button"]);
  });

  it("stops at circular default re-exports", () => {
    const entry = 'export { default as Button } from "./a";';
    const cycles = [
      { "src/a.ts": 'export { default } from "./b";', "src/b.ts": 'export { default } from "./a";' },
      { "src/a.ts": 'import B from "./b";\nexport default B;', "src/b.ts": 'import A from "./a";\nexport default A;' },
    ];
    for (const cycle of cycles) {
      assert.deepEqual(context({ "package.json": PACKAGE, "src/index.ts": entry, ...cycle }).components, ["Button"]);
    }
  });

  it("reads JSDoc from an inline default declaration", () => {
    const { knownDeprecated } = context({
      "package.json": PACKAGE,
      "src/index.ts": 'export { default as LegacyButton } from "./button";',
      "src/button.ts": "/** @deprecated Use Button instead. */\nexport default function LegacyButton() {}",
    });
    assert.deepEqual(Array.from(knownDeprecated), ["LegacyButton"]);
    assert.equal(
      run("deprecation.marked", {
        "package.json": PACKAGE,
        "src/index.ts": 'export { default as LegacyButton } from "./button";',
        "src/button.ts": "/** @deprecated Use Button instead. */\nexport default async function LegacyButton() {}",
      }).outcome,
      "pass",
    );
  });

  it("does not credit one declaration with an earlier declaration's JSDoc", () => {
    const { exportedSymbols, knownDeprecated } = context({
      "package.json": PACKAGE,
      "src/index.ts": [
        "/** Sizes. */",
        "type Internal = { /** @deprecated use `size` */ large?: boolean };",
        "/** A button. */",
        BUTTON,
      ].join("\n"),
    });

    assert.deepEqual(exportedSymbols.map((symbol) => symbol.leadingComment), ["/** A button. */"]);
    assert.deepEqual(Array.from(knownDeprecated), []);
  });

  it("reads JSDoc from the default-export statement", () => {
    const { knownDeprecated } = context({
      "package.json": PACKAGE,
      "src/index.ts": 'export { default as Badge } from "./Badge";',
      "src/Badge.tsx": "const Badge = () => null;\n/** @deprecated Use Label instead. */\nexport default Object.assign(Badge, {});",
    });

    assert.deepEqual(Array.from(knownDeprecated), ["Badge"]);
  });
});

describe("unmeasured checks report N/A instead of passing", () => {
  it("does not score prop documentation or soundness when no props resolve", () => {
    const tree = { "package.json": PACKAGE, "src/index.ts": BUTTON };
    for (const checkId of ["docs.prop-descriptions", "api.prop-type-soundness"]) {
      assert.equal(run(checkId, tree).outcome, "na", checkId);
    }
  });

  it("does not score instruction-manual orientation when metadata has no component code", () => {
    const result = run("agent.instruction-manual", {
      "package.json": PACKAGE,
      "src/index.ts": BUTTON,
      "AGENTS.md": '# Notes\n\n```sh\ngrep "<code>" docs\n```\n\n```json\n{ "html": "<div class=\\"x\\">" }\n```\n',
    });
    assert.equal(result.outcome, "na");
  });

  it("does not score manifest coverage when Storybook 11 generates the manifest at build time", () => {
    const tree = {
      "package.json": JSON.stringify({ name: "@acme/ui", exports: { ".": "./src/index.ts" }, devDependencies: { storybook: "^11.0.0" } }),
      "src/index.ts": BUTTON,
      ".storybook/main.ts": "export default { stories: [] };",
    };
    assert.equal(run("agent.manifest-coverage", tree).outcome, "na");
    assert.equal(
      run("agent.manifest-coverage", { ...tree, ".storybook/main.ts": "export default { features: { componentsManifest: false } };" }).outcome,
      "fail",
    );
  });
});

describe("prop documentation", () => {
  const indexed = { "package.json": PACKAGE, "src/index.ts": 'export { Button } from "./Button";' };

  it("reads forwardRef type arguments, intersections, and imported types", () => {
    const result = run("docs.prop-descriptions", {
      ...indexed,
      "src/Button.tsx": 'import type { SizeProps } from "./types";\ntype Own = { /** Visual weight. */ variant?: string };\nexport const Button = forwardRef<HTMLButtonElement, Own & SizeProps>((props, ref) => null);',
      "src/types.ts": "export type SizeProps = { size?: string };",
    });
    assert.match(result.measure.detail, /^1\/2 own props are described/);
    assert.deepEqual(result.evidence, ["Button: size"]);
  });

  it("reads the declaration file beside a JavaScript component", () => {
    const result = run("docs.prop-descriptions", {
      "package.json": JSON.stringify({ name: "@acme/ui", exports: { ".": "./src/index.js" } }),
      "src/index.js": 'export { default as Alert } from "./Alert";',
      "src/Alert.js": "export default function Alert(props) { return null; }",
      "src/Alert.d.ts": "export interface AlertProps {\n  /** How serious it is. */\n  severity?: string;\n}",
    });
    assert.equal(result.outcome, "pass");
  });

  it("ignores platform props and accepts Markdown prop tables", () => {
    const tree = { ...indexed, "src/Button.tsx": "type ButtonProps = { className?: string; children?: ReactNode; size?: string };\nexport function Button(props: ButtonProps) { return null; }" };
    assert.deepEqual(run("docs.prop-descriptions", tree).evidence, ["Button: size"]);
    assert.equal(
      run("docs.prop-descriptions", {
        ...tree,
        "docs/button.md": "# Button\n\n## API\n\n| Property | Description | Type |\n| --- | --- | --- |\n| size | How large the button is | string |\n",
      }).outcome,
      "pass",
    );
  });
});

describe("prop type soundness", () => {
  it("scores method signatures like function-typed props", () => {
    const score = (member: string) =>
      run("api.prop-type-soundness", {
        "package.json": PACKAGE,
        "src/index.ts": `export type ButtonProps = { ${member} };\nexport function Button(props: ButtonProps) { return null; }`,
      }).measure;
    assert.deepEqual(score("onClick(event: any): void;"), score("onClick: (event: any) => void;"));
    assert.equal(score("onClick(event: any): void;").value, 1);
    assert.equal(score("onClick(event: MouseEvent): void;").value, 0);
  });
});

describe("example imports", () => {
  const story = (source: string) => `import { Button } from "${source}";\nexport const A = () => <Button />;`;

  it("gives no credit for another library's component of the same name", () => {
    const tree = { "package.json": PACKAGE, "src/index.ts": BUTTON, "src/Button.stories.tsx": story("another-ui") };
    assert.equal(run("docs.example-imports-real", tree).outcome, "na");
    assert.deepEqual(run("docs.usage-examples", tree).evidence, ["Button"]);
    assert.deepEqual(run("docs.undocumented-exports", tree).evidence, ["Button"]);
  });

  describe("that reach the system but name nothing it exports", () => {
    const exportsMap = { ".": "./src/index.ts", "./helpers": "./src/helpers.ts", "./parts/*": "./src/parts/*.ts", "./parts/internal": null };
    const tree = {
      "package.json": JSON.stringify({ name: "ui", exports: exportsMap }),
      "src/index.ts": 'export * from "./Button";',
      "src/Button.ts": BUTTON,
      "src/helpers.ts": "export const foo = 1;",
      "src/parts/Button.ts": 'export { Button as default, Button } from "../Button";',
      "src/barrel.ts": 'export * from "./Button";',
      "src/opaque.ts": 'export * from "some-lib";',
      "src/common.js": "module.exports = { Button: require('./Button').Button };",
    };
    const outcomes = (statement: string, overrides: Record<string, string> = {}) => {
      const files = { ...tree, ...overrides, "src/Button.stories.tsx": `${statement}\nexport const A = () => <Button />;` };
      return [
        run("docs.example-imports-real", files).outcome,
        run("docs.usage-examples", files).outcome,
        run("docs.undocumented-exports", files).outcome,
      ].join(" ");
    };
    const named = (source: string) => `import { Button } from "${source}";`;
    const byDefault = (source: string) => `import Button from "${source}";`;

    it("fails confirmed broken imports and gives them no credit", () => {
      for (const statement of [
        named("./helpers"),
        named("./missing"),
        byDefault("./Button"),
        named("ui/missing"),
        named("ui/helpers"),
        named("ui/parts/internal"),
        byDefault("ui"),
      ]) {
        assert.equal(outcomes(statement), "fail fail fail", statement);
      }
      assert.equal(outcomes(named("ui/missing"), { "package.json": PACKAGE.replace("@acme/ui", "ui") }), "fail fail fail");
    });

    it("accepts working imports, and ones it cannot disprove", () => {
      for (const statement of [
        named("ui"),
        named("./Button"),
        named("./barrel"),
        named("ui/parts/Button"),
        byDefault("ui/parts/Button"),
        named("./opaque"),
        named("./common"),
      ]) {
        assert.equal(outcomes(statement), "pass pass pass", statement);
      }
      // Without an exports map every file in the package is reachable.
      const open = { "package.json": JSON.stringify({ name: "ui", main: "./src/index.ts" }) };
      assert.equal(outcomes(named("ui/src/Button"), open), "pass pass pass");
      assert.equal(outcomes(named("ui/lib/button"), open), "pass pass pass");
    });
  });

  it("credits a sibling package only when it declares the component", () => {
    const tree = {
      "packages/ui/package.json": JSON.stringify({ name: "@acme/ui", exports: { ".": "./src/index.ts" } }),
      "packages/ui/src/index.ts": 'export { Button } from "@acme/button";\nexport function Card() { return null; }',
      "packages/button/package.json": JSON.stringify({ name: "@acme/button", private: true, exports: { ".": "./src/index.ts" } }),
      "packages/button/src/index.ts": BUTTON,
      "packages/legacy/package.json": JSON.stringify({ name: "@acme/legacy", private: true, exports: { ".": "./src/index.ts" } }),
      "packages/legacy/src/index.ts": BUTTON,
    };
    const missing = (source: string) => run("docs.usage-examples", { ...tree, "apps/docs/examples/a.tsx": story(source) }).evidence;
    assert.deepEqual(missing("@acme/ui"), ["Card"]);
    assert.deepEqual(missing("@acme/button"), ["Card"]);
    assert.deepEqual(missing("@acme/legacy"), ["Button", "Card"]);
    assert.deepEqual(missing("../../../packages/legacy/src"), ["Button", "Card"]);
  });

  it("ignores imports from other packages", () => {
    const result = run("docs.example-imports-real", {
      "package.json": PACKAGE,
      "src/index.ts": BUTTON,
      "src/Button.stories.tsx": 'import { Button } from "@acme/ui";\nimport { Plus } from "some-icons";\nexport const A = () => <Button><Plus /></Button>;',
    });
    assert.equal(result.outcome, "pass");
    assert.match(result.measure.detail, /^1\/1 /);
  });
});

describe("usage guidance", () => {
  it("does not credit a component because it shares a file with guidance about another", () => {
    const result = run("guidance.when-to-use", {
      "package.json": PACKAGE,
      "src/index.ts": `${BUTTON}\nexport function Card() { return null; }`,
      "docs.md": "## Button\n\nWhen to use Button: primary actions.\n\n## Card\n\nCard groups content.\n",
    });
    assert.deepEqual(result.evidence, ["Card"]);
  });
});

describe("deprecation evidence", () => {
  const exportsTabs = { "package.json": PACKAGE, "src/index.ts": "export function Tabs() { return null; }" };
  const deprecated = (prose: string) => Array.from(context({ ...exportsTabs, "NOTES.md": prose }).knownDeprecated);

  it("accepts statements about the component", () => {
    assert.deepEqual(deprecated("`Tabs` is deprecated. Use TabList."), ["Tabs"]);
    assert.deepEqual(deprecated("- Tabs (deprecated)"), ["Tabs"]);
    assert.deepEqual(deprecated("- `Tabs` (deprecated since v4, use TabList)"), ["Tabs"]);
  });

  it("rejects statements about its members or history", () => {
    assert.deepEqual(deprecated("The `selected` prop on `Tabs` is deprecated."), []);
    assert.deepEqual(deprecated("Remove Tabs deprecated API (#123)"), []);
    assert.deepEqual(deprecated("Tabs (the old variant is deprecated)"), []);
    assert.deepEqual(deprecated("Tabs (deprecated props removed)"), []);
  });
});

describe("design tokens", () => {
  const tokens = (relativePath: string, value: unknown) =>
    run("tokens.machine-readable", { "package.json": PACKAGE, "src/index.ts": BUTTON, [relativePath]: JSON.stringify(value) });

  it("accepts DTCG 2025.10 dimensions, durations, references, and .tokens files", () => {
    const result = tokens("src/base.tokens", {
      space: { $type: "dimension", sm: { $value: { value: 4, unit: "px" } }, md: { $value: "{space.sm}" }, lg: { $ref: "#/space/sm" } },
      fast: { $type: "duration", $value: { value: 100, unit: "ms" } },
    });
    assert.equal(result.outcome, "pass", result.measure.detail);
  });

  it("rejects a dimension with an unknown unit", () => {
    assert.equal(tokens("src/tokens.json", { sm: { $type: "dimension", $value: { value: 4, unit: "furlong" } } }).outcome, "fail");
  });

  it("does not treat every JSON file with a $schema as a token source", () => {
    const { tokenSources } = context({
      "package.json": PACKAGE,
      "src/index.ts": BUTTON,
      "src/renovate.json": JSON.stringify({ $schema: "https://docs.renovatebot.com/renovate-schema.json", extends: [] }),
    });
    assert.deepEqual(tokenSources, []);
  });
});

describe("agent metadata carriers", () => {
  const base = { "package.json": PACKAGE, "src/index.ts": 'export { Button } from "./Button";', "src/Button.tsx": BUTTON };

  it("counts common per-component metadata files as manifests", () => {
    const carriers: Record<string, string> = {
      "src/Button.docs.json": JSON.stringify({ name: "Button", props: [] }),
      "custom-elements.json": JSON.stringify({ modules: [{ declarations: [{ name: "Button" }] }] }),
      "registry.json": JSON.stringify({ items: [{ name: "button", type: "registry:ui" }] }),
      "src/Button.doc.mjs": 'export const docs = { name: "Button", description: "Starts an action." };',
    };
    for (const [path, content] of Object.entries(carriers)) {
      assert.equal(run("agent.manifest-coverage", { ...base, [path]: content }).outcome, "pass", path);
    }
  });

  it("does not count configuration that only looks like a manifest", () => {
    const impostors: Record<string, string> = {
      "components.json": JSON.stringify({ $schema: "https://ui.shadcn.com/schema.json", name: "Button", style: "new-york", aliases: {} }),
      "public/manifest.json": JSON.stringify({ name: "Button", icons: [], start_url: "/" }),
    };
    for (const [path, content] of Object.entries(impostors)) {
      assert.equal(run("agent.manifest-coverage", { ...base, [path]: content }).outcome, "fail", path);
    }
  });

  it("reads shipped skills but not the repository's own contributor tooling", () => {
    const skill = "Use `Button` from `@acme/ui` for every action.";
    assert.equal(run("agent.context-file-quality", { ...base, "skills/acme/SKILL.md": skill }).outcome, "pass");
    assert.equal(run("agent.context-file-quality", { ...base, ".agents/skills/release/SKILL.md": skill }).outcome, "fail");
  });

  it("fails context files that never name a component, and ignores platform names", () => {
    assert.equal(run("agent.context-file-quality", { ...base, "AGENTS.md": "Run the tests before pushing." }).outcome, "fail");
    const result = run("agent.context-file-quality", { ...base, "AGENTS.md": "Wrap `Button` in `Suspense`; name yours `MyButton`. Avoid `GhostButton`." });
    assert.deepEqual(result.evidence, ["GhostButton"]);
  });
});

describe("CLI", () => {
  const cli = (...args: string[]) => spawnSync(process.execPath, [join(process.cwd(), "dist/src/cli.js"), "audit", ...args], { encoding: "utf8" });

  it("does not present a score as a verdict when it found no components", () => {
    withTempTree(
      (root) => writeFileSync(join(root, "README.md"), "# Not a design system"),
      (root) => assert.match(cli(root).stdout, /Not assessable/),
    );
  });

  it("reports an unknown --package in one line, without a stack trace", () => {
    const result = cli("fixtures/m1/combined-six-pack", "--package", "@acme/nope");
    assert.equal(result.status, 1);
    assert.match(result.stderr, /^ds-bench: .*@acme\/nope.*\n$/);
  });
});
