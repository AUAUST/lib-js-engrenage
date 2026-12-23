import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { ESLint, type Linter } from "eslint";
import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config";
import { runSync, settleChanges } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createEslintConfig } from "#tools/eslint/operations/createEslintConfig.ts";
import type { Rules } from "#tools/eslint/types";

declare global {
  namespace Engrenage {
    interface PackRules {
      "subject/no-foo"?: Linter.RuleEntry<[{ allow: string[] }]>;
    }
  }
}

const name = "@fixtures/subject";

const rules = `{
  "no-foo": { create: (context) => ({ Identifier(node) { if (node.name === "foo") context.report({ node, message: "No foo" }); } }) },
  "no-bar": { create: () => ({}) },
  "no-baz": { create: () => ({}) },
  "typed": { meta: { docs: { requiresTypeChecking: true } }, create: () => ({}) },
}`;

const packs = `{
  "recommended": { rules: { "subject/no-foo": "error" } },
  "recommended-type-checked": { rules: { "subject/typed": "error" } },
  "preferences": { rules: { "subject/no-bar": "error" } },
  "strict": { rules: { "subject/no-baz": "error" } },
}`;

function plugin(configs = packs, namespace = "subject"): string {
  return `{ meta: { namespace: "${namespace}" }, rules: ${rules}, configs: ${configs} }`;
}

function createProject({
  extensions = JSON.stringify([name]),
  module = plugin(),
}: { extensions?: string; module?: string } = {}) {
  return createTemporaryProject({
    "package.json": '{"name":"sample","type":"module","devDependencies":{"eslint":"*"}}',
    "packages/inner/.workspace.json": "{}",
    "packages/inner/package.json": '{"name":"inner","type":"module"}',
    "packages/inner/src/index.ts": "export const foo = 1;\n",
    "src/index.ts": "export const foo = 1;\n",
    ".config/engrenage.ts": `export default { extensions: ${extensions} };`,
    [`node_modules/${name}/package.json`]: JSON.stringify({
      name,
      type: "module",
      exports: { "./eslint": "./eslint.js" },
    }),
    [`node_modules/${name}/eslint.js`]: `export default ${module};`,
  });
}

async function createConfigs(root: string, typeAware = false) {
  return createEslintConfig(await loadConfig(root), { typeAware });
}

async function listRules(
  options: Parameters<typeof createProject>[0],
  typeAware = false,
): Promise<string[]> {
  const project = createProject(options);

  const configs = await createConfigs(project.root, typeAware);

  const set = configs.flatMap((config) => Object.keys(config.rules ?? {}));

  return [...new Set(set)].filter((rule) => rule.startsWith("subject/")).sort();
}

function choose(choice: string): { extensions: string } {
  return { extensions: `{ "${name}": ${choice} }` };
}

describe("a listed package's packs", () => {
  test("run by default, type-aware ones under `typeAware`", async () => {
    expect(await listRules({})).toEqual(["subject/no-bar", "subject/no-foo"]);

    expect(await listRules({}, true)).toContain("subject/typed");
  });

  test.each([
    ['{ "eslint.packs": { preferences: false } }', ["subject/no-foo"]],
    ['{ "*": { preferences: false } }', ["subject/no-foo"]],
    ['{ "eslint.packs": { "*": false, strict: true } }', ["subject/no-baz"]],
    ['{ "eslint.packs": { "*": true } }', ["subject/no-bar", "subject/no-foo"]],
    ['{ "eslint.packs": false }', []],
  ])("follow the choice %s", async (choice, expected) => {
    expect(await listRules(choose(choice))).toEqual(expected);
  });

  test("fail on a choice naming none", async () => {
    await expect(
      listRules(choose('{ "eslint.packs": { missing: false } }')),
    ).rejects.toThrow(
      /"missing": no entry has that name; entries: recommended/,
    );
  });

  test("lint every scope beside a project importing the plugin", async () => {
    const project = createProject();

    const file = join(project.root, `node_modules/${name}/eslint.js`);

    const { default: imported } = await import(file);

    const eslint = new ESLint({
      cwd: project.root,
      overrideConfigFile: true,
      overrideConfig: [
        ...(await createConfigs(project.root)),
        {
          plugins: { subject: imported },
        },
      ],
    });

    const results = await eslint.lintFiles([
      "src/index.ts",
      "packages/inner/src/index.ts",
    ]);

    expect(
      results.map(({ messages }) => {
        return messages.some(({ ruleId }) => ruleId === "subject/no-foo");
      }),
    ).toEqual([true, true]);
  });
});

test("an extension object contributes packs", async () => {
  const extensions = `[{ name: "local", contributes: { "eslint.packs": [{ load: async () => (${plugin()}) }] } }]`;

  expect(await listRules({ extensions })).toEqual([
    "subject/no-bar",
    "subject/no-foo",
  ]);
});

describe("a refused plugin names its package", () => {
  test.each([
    ["no prefix", "{ rules: {} }", /meta\.namespace/],
    [
      "files",
      plugin('{ recommended: { files: ["a"], rules: {} } }'),
      /sets files/,
    ],
    [
      "a type-aware rule outside its pack",
      plugin('{ recommended: { rules: { "subject/typed": "error" } } }'),
      /"recommended-type-checked" can/,
    ],
    [
      "a foreign rule",
      plugin('{ recommended: { rules: { "no-undef": "error" } } }'),
      /no rule of it/,
    ],
    [
      "a rule in both default packs",
      plugin(
        '{ recommended: { rules: { "subject/no-foo": "error" } }, preferences: { rules: { "subject/no-foo": "warn" } } }',
      ),
      /both set/,
    ],
    ["a held prefix", plugin("{}", "engrenage"), /claims the prefix/],
  ])("%s", async (_case, module, message) => {
    const listed = listRules({ module });

    await expect(listed).rejects.toThrow(`"${name}"`);

    await expect(listed).rejects.toThrow(message);
  });

  test("a prefix another contributed plugin holds", async () => {
    const extensions = `["${name}", { name: "local", contributes: { "eslint.packs": [{ load: async () => (${plugin()}) }] } }]`;

    await expect(listRules({ extensions })).rejects.toThrow(
      /"local" claims the prefix "subject", which a plugin of "@fixtures\/subject"/,
    );
  });
});

test("sync declares the rule types of listed packages, until none ships any", async () => {
  const project = createProject();

  const file = join(project.root, ".config/eslint.d.ts");

  async function sync() {
    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    const failures = await runSync(config, { names: ["eslint rule types"] });

    await settleChanges(config, { check: false, failures });
  }

  await sync();

  expect(readFileSync(file, "utf-8")).toContain(
    `import type { Rules as Rules0 } from "${name}/eslint";`,
  );

  project.write(".config/engrenage.ts", "export default {};");

  loadConfig.refresh(project.root);

  await sync();

  expect(existsSync(file)).toBe(false);
});

test("a declared rule's options are typed", () => {
  const valid: Rules = { "subject/no-foo": ["info", { allow: ["foo"] }] };

  // @ts-expect-error `allow` takes a list
  const invalid: Rules = { "subject/no-foo": ["error", { allow: 1 }] };

  expect([valid, invalid]).toHaveLength(2);
});
