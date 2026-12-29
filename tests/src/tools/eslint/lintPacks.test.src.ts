import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { ESLint, type Linter } from "eslint";
import { describe, expect, test } from "vitest";

import {
  filter,
  flatMap,
  map,
  sort,
  toDeduplicated,
} from "@auaust/toolkit/array";
import { entries, keys, record } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { loadConfig } from "#project/config";
import { constants, index, utils } from "#project/roles";
import { runSync, settleChanges } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { createEslintConfig } from "#tools/eslint/operations/createEslintConfig.ts";
import { deriveInfoRules } from "#tools/eslint/operations/deriveInfoRules.ts";
import { loadInfoRules } from "#tools/eslint/operations/loadInfoRules.ts";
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
  src: source = "undefined",
  files = {},
}: {
  extensions?: string;
  module?: string;
  src?: string;
  files?: Readonly<Record<string, string>>;
} = {}) {
  return createTemporaryProject({
    "package.json": '{"name":"sample","type":"module","devDependencies":{"eslint":"*"}}',
    "packages/inner/.workspace.json": "{}",
    "packages/inner/package.json": '{"name":"inner","type":"module"}',
    "packages/inner/src/index.ts": "export const foo = 1;\n",
    "src/index.ts": "export const foo = 1;\n",
    ".config/engrenage.ts": `export default { extensions: ${extensions}, src: ${source} };`,
    [`node_modules/${name}/package.json`]: JSON.stringify({
      name,
      type: "module",
      exports: { "./eslint": "./eslint.js" },
    }),
    [`node_modules/${name}/eslint.js`]: `export default ${module};`,
    ...files,
  });
}

async function createConfigs(root: string, typeAware = false) {
  return createEslintConfig(await loadConfig(root), { typeAware });
}

async function createLinter(
  root: string,
  {
    typeAware = false,
    added = [],
  }: { typeAware?: boolean; added?: Linter.Config[] } = {},
) {
  return new ESLint({
    cwd: root,
    overrideConfigFile: true,
    overrideConfig: [...(await createConfigs(root, typeAware)), ...added],
  });
}

async function lintScopes(eslint: ESLint, rule: string): Promise<string[][]> {
  const results = await eslint.lintFiles([
    "src/index.ts",
    "packages/inner/src/index.ts",
  ]);

  return map(results, ({ messages }) => {
    return map(
      filter(messages, ({ ruleId }) => {
        return ruleId === rule;
      }),
      ({ message }) => {
        return message;
      },
    );
  });
}

async function listRules(
  options: Parameters<typeof createProject>[0],
  typeAware = false,
): Promise<string[]> {
  const project = createProject(options);

  const configs = await createConfigs(project.root, typeAware);

  const set = flatMap(configs, (config) => keys(config.rules ?? {}));

  return sort(
    filter(toDeduplicated(set), (rule) => {
      return startsWith(rule, "subject/");
    }),
  );
}

function choose(choice: string): { extensions: string } {
  return { extensions: `{ "${name}": ${choice} }` };
}

function contributed(entry: string): string {
  return `{ name: "local", contributes: { "eslint.packs": [{ ${entry} }] } }`;
}

function contribute(entry: string): { extensions: string } {
  return { extensions: `[${contributed(entry)}]` };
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

    const eslint = await createLinter(project.root, {
      added: [
        {
          plugins: { subject: imported },
        },
      ],
    });

    expect(await lintScopes(eslint, "subject/no-foo")).toEqual([
      ["No foo"],
      ["No foo"],
    ]);
  });
});

test("an extension object contributes packs", async () => {
  expect(
    await listRules(contribute(`load: async () => (${plugin()})`)),
  ).toEqual(["subject/no-bar", "subject/no-foo"]);
});

describe("a plugin an extension object builds from the config", () => {
  const infoPacks = packs.replace('"error"', '"info"');

  test("judges each scope by that scope's own config", async () => {
    const project = createProject(
      contribute(`load: () => async (config) => {
        const name = await config.resolve("name");

        return {
          meta: { namespace: "subject" },
          rules: { scope: { create: (context) => ({ Program(node) { context.report({ node, message: name }); } }) } },
          configs: { recommended: { rules: { "subject/scope": "error" } } },
        };
      }`),
    );

    const eslint = await createLinter(project.root);

    expect(await lintScopes(eslint, "subject/scope")).toEqual([
      ["sample"],
      ["inner"],
    ]);
  });

  test("may set rules to `info`, listed as info rules", async () => {
    const project = createProject(
      contribute(`load: () => () => (${plugin(infoPacks)})`),
    );

    const configs = await createConfigs(project.root);

    expect(deriveInfoRules(configs)).toContain("subject/no-foo");

    expect(await loadInfoRules(project.root)).toContain("subject/no-foo");
  });

  test("refuses entries beside another pack's rule for a rule it lacks", async () => {
    const project = createProject(
      contribute(`
        load: () => () => (${plugin()}),
        rulesBeside: { "other/rule": { "subject/no-missing": "off" } },
      `),
    );

    await expect(createConfigs(project.root)).rejects.toThrow(
      'its entry sets "subject/no-missing" beside "other/rule", which is no rule of it',
    );
  });

  test("runs each rule on the files its entry states", async () => {
    const project = createProject(
      contribute(`
        load: () => () => (${plugin()}),
        ruleFiles: {
          "subject/no-foo": { files: ["files.test"] },
          "subject/no-bar": { ignores: ["files.test"] },
          "subject/typed": { files: ["files.test"] },
        },
      `),
    );

    const eslint = await createLinter(project.root, { typeAware: true });

    async function listApplied(file: string): Promise<string[]> {
      const { rules: applied } = await eslint.calculateConfigForFile(file);

      return sort(
        filter(keys(applied), (rule) => {
          return startsWith(rule, "subject/");
        }),
      );
    }

    expect(await listApplied("src/index.ts")).toEqual(["subject/no-bar"]);

    expect(await listApplied("tests/index.test.ts")).toEqual([
      "subject/no-foo",
      "subject/typed",
    ]);
  });

  test("fails on files stated for a rule it lacks", async () => {
    await expect(
      listRules(
        contribute(
          `load: () => (${plugin()}), ruleFiles: { "subject/missing": {} }`,
        ),
      ),
    ).rejects.toThrow(
      /"local":\nits entry states files for "subject\/missing"/,
    );
  });
});

describe("entries stated for a role", () => {
  const entry = contributed(`
    load: () => (${plugin()}),
    ruleFiles: { "subject/no-bar": { ignores: ["files.src"] } },
    rulesByRole: {
      constants: {
        "subject/no-foo": "off",
        "subject/typed": "info",
        "subject/no-bar": "error",
        "subject/no-baz": "error",
      },
    },
  `);

  async function listSeverities(
    file: string,
    {
      rules: own = {},
      extensions = `[${entry}]`,
    }: { rules?: Linter.RulesRecord; extensions?: string } = {},
  ): Promise<Record<string, unknown>> {
    const project = createProject({
      extensions,
      src: JSON.stringify({
        roles: [index(), constants({ rules: own }), utils()],
        structure: { layers: ["project"] },
      }),
      files: {
        "src/project/feature/index.ts": "export {};\n",
        "src/project/feature/constants.ts": "export {};\n",
        "src/project/feature/utils/one.ts": "export {};\n",
      },
    });

    const eslint = await createLinter(project.root, { typeAware: true });

    await eslint.lintText("export const foo = 1;\n", { filePath: file });

    const { rules: applied } = await eslint.calculateConfigForFile(file);

    return record(
      flatMap(entries<Record<string, unknown[]>>(applied), ([rule, value]) => {
        return startsWith(rule, "subject/") ? [[rule, value[0]] as const] : [];
      }),
    );
  }

  test("replace its packs' in that role's files only, where a taken pack runs the rule", async () => {
    expect(await listSeverities("src/project/feature/constants.ts")).toEqual({
      "subject/no-foo": 0,
      "subject/typed": 1,
    });

    expect(await listSeverities("src/project/feature/utils/one.ts")).toEqual({
      "subject/no-foo": 2,
      "subject/typed": 2,
    });
  });

  test("yield to the project's `rules` on the role, rule by rule", async () => {
    expect(
      await listSeverities("src/project/feature/constants.ts", {
        rules: { "subject/typed": "error" },
      }),
    ).toEqual({
      "subject/no-foo": 0,
      "subject/typed": 2,
    });
  });

  test("leave with the pack", async () => {
    expect(
      await listSeverities("src/project/feature/constants.ts", {
        extensions: `[${entry}, { local: { "eslint.packs": false } }]`,
      }),
    ).toEqual({});
  });

  test("fail on a rule the plugin lacks", async () => {
    await expect(
      listRules(
        contribute(
          `load: () => (${plugin()}), rulesByRole: { utils: { "subject/missing": "off" } }`,
        ),
      ),
    ).rejects.toThrow(
      'its entry sets "subject/missing" for the role "utils", which is no rule of it',
    );
  });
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
    ["a function", `() => (${plugin()})`, /default export is a function/],
    [
      "an `info` rule",
      plugin('{ recommended: { rules: { "subject/no-foo": "info" } } }'),
      /to "info", which only/,
    ],
    ["a held prefix", plugin("{}", "engrenage"), /claims the prefix/],
  ])("%s", async (_case, module, message) => {
    const listed = listRules({ module });

    await expect(listed).rejects.toThrow(`"${name}"`);

    await expect(listed).rejects.toThrow(message);
  });

  test("a prefix another contributed plugin holds", async () => {
    const extensions = `["${name}", ${contributed(`load: async () => (${plugin()})`)}]`;

    await expect(listRules({ extensions })).rejects.toThrow(
      /"local" claims the prefix "subject", which a plugin of "@fixtures\/subject"/,
    );
  });
});

describe("metalbrain's packs", () => {
  test("stay out of a project without its package", async () => {
    const configs = await createConfigs(createProject().root);

    const rules = flatMap(configs, (config) => keys(config.rules ?? {}));

    expect(
      filter(rules, (rule) => {
        return startsWith(rule, "metalbrain/");
      }),
    ).toEqual([]);
  });

  test.each([
    ["[]", [1]],
    ['{ "@auaust/metalbrain/package": { "eslint.packs": false } }', []],
  ])("under `extensions: %s`", async (extensions, lines) => {
    const eslint = await createLinter(
      hostMetalbrain(createProject({ extensions })).root,
    );

    const [result] = await eslint.lintText("// see @debt below\nexport {};\n", {
      filePath: "src/index.ts",
    });

    const reported = filter(result?.messages, ({ ruleId, severity }) => {
      return ruleId === "metalbrain/debt-markers" && severity === 2;
    });

    expect(map(reported, ({ line }) => line)).toEqual(lines);
  });
});

describe("batiment's packs", () => {
  async function createBatimentConfigs(extensions: string) {
    return createConfigs(createProject({ extensions }).root, true);
  }

  async function listBatimentRules(extensions: string): Promise<string[]> {
    const configs = await createBatimentConfigs(extensions);

    return filter(
      flatMap(configs, (config) => {
        return keys(config.rules ?? {});
      }),
      (rule) => {
        return startsWith(rule, "batiment/");
      },
    );
  }

  test("follow the choices of `extensions`", async () => {
    const preferences = "batiment/import-type-barrels";

    const rules = await listBatimentRules("[]");

    expect(rules).toContain(preferences);

    expect(
      await listBatimentRules(
        '{ "*": { "eslint.packs": { preferences: false } } }',
      ),
    ).toEqual(filter(rules, (rule) => rule !== preferences));

    expect(
      await listBatimentRules(
        '{ "@auaust/batiment": { "eslint.packs": false } }',
      ),
    ).toEqual([]);
  });

  test("report effect hints as `info`", async () => {
    expect(deriveInfoRules(await createBatimentConfigs("[]"))).toContain(
      "batiment/import-effect-hints",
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
