import { execFileSync } from "node:child_process";
import { relative } from "node:path";

import { ESLint, type Linter } from "eslint";
import { describe, expect, expectTypeOf, test } from "vitest";

import { filter, find, includes, join, map } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";
import type { Maybe } from "@auaust/toolkit/types";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createFixtureConfig } from "#tests/helpers/createFixtureConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getFixture } from "#tests/helpers/getFixture.ts";
import { getFixtureLinter } from "#tests/helpers/getFixtureLinter.ts";
import { lintedRules } from "#tests/helpers/lintedRules.ts";
import { infoRulesSetting } from "#tools/eslint/constants";
import type {
  ConfigKey,
  ConfigSections,
  Dependencies,
  LoadedConfig,
} from "#project/config/types";
import type { ResolvedTraits } from "#project/presets/types";
import type { Config, Options } from "#tools/eslint/types";

const root = getFixture("eslint");

function overrideSections(
  config: LoadedConfig,
  overrides: ReadonlyMap<ConfigKey, unknown>,
): LoadedConfig {
  function resolve<Key extends ConfigKey>(
    key: Key,
  ): Promise<ConfigSections[Key]>;
  function resolve(key: ConfigKey): Promise<unknown> {
    return overrides.has(key)
      ? toPromise(overrides.get(key))
      : config.resolve(key);
  }

  return { ...config, resolve };
}

const performanceSource = `import { string } from "zod";
import z, { z as zod } from "zod/mini";

import { map } from "@auaust/toolkit/object";

export { object } from "zod/mini";

export const values = [map, string, z.string, zod.string];
`;

async function lintedPerformanceRules(
  {
    traits,
    dependencies,
  }: {
    traits: ResolvedTraits;
    dependencies?: Dependencies;
  },
  rules: Linter.RulesRecord = {},
) {
  const config = await loadConfig(root);

  const eslint = new ESLint({
    cwd: root,
    overrideConfigFile: true,
    overrideConfig: [
      ...(await createFixtureConfig(
        overrideSections(
          config,
          new Map<ConfigKey, unknown>([
            ["traits", traits],
            [
              "dependencies",
              dependencies ?? (await config.resolve("dependencies")),
            ],
          ]),
        ),
        { typeAware: false },
      )),
      { rules },
    ],
  });

  const [result] = await eslint.lintText(performanceSource, {
    filePath: "src/performance.ts",
  });

  return map(result?.messages ?? [], (message) => message.ruleId);
}

describe("createEslintConfig", () => {
  test.each([
    [{ typeAware: true }, true],
    [{ typeAware: false }, false],
    [{ recommended: false }, false],
  ])("enables typed recommended rules with %j", async (options, enabled) => {
    const eslint = await getFixtureLinter(options);

    const [result] = await eslint.lintText(
      "export const values = [1];\ndelete values[0];\n",
      {
        filePath: "src/unions.ts",
      },
    );

    const rules = map(result?.messages ?? [], (message) => message.ruleId);

    expect(includes(rules, "@typescript-eslint/no-array-delete")).toBe(enabled);

    expect(result?.fatalErrorCount).toBe(0);
  });

  test.each([
    ["src/example.ts", true],
    ["bin/example.ts", true],
    ["scripts/example.ts", true],
    ["tests/example.test.ts", true],
    ["tool.config.ts", true],
    [".config/engrenage.ts", true],
    ["package.json", false],
  ])("scopes typed recommended rules in %s", async (filePath, enabled) => {
    const eslint = await getFixtureLinter();

    const config = (await eslint.calculateConfigForFile(filePath)) as
      Config | undefined;

    expect(config?.rules?.["@typescript-eslint/no-array-delete"]).toEqual(
      enabled ? [2] : undefined,
    );

    if (!enabled) {
      return;
    }

    expect(config?.rules?.["@typescript-eslint/no-unsafe-assignment"]).toEqual([
      0,
    ]);

    expect(
      config?.rules?.["@typescript-eslint/no-unsafe-member-access"],
    ).toEqual([0]);

    expect(config?.languageOptions?.parserOptions).toMatchObject({
      projectService: true,
      disallowAutomaticSingleRunInference: true,
    });
  });

  test("reports the shared conventions in source files", async () => {
    const rules = await lintedRules("src/violations.ts");

    expect(rules).toEqual(
      expect.arrayContaining(["engrenage/curly", "engrenage/no-loose-equal"]),
    );

    expect(
      filter(rules, (rule) => rule === "engrenage/no-loose-equal"),
    ).toHaveLength(1);
  });

  test("reports each restriction under its own rule", async () => {
    expect(await lintedRules("src/restricted.ts")).toEqual([
      "engrenage/no-runtime-typeof",
      "engrenage/no-typeof-undefined",
    ]);
  });

  test("enables the performance conventions with the published trait", async () => {
    expect(
      await lintedPerformanceRules({
        traits: { published: false },
      }),
    ).toEqual([]);

    expect(
      await lintedPerformanceRules({
        traits: { published: true },
      }),
    ).toEqual([
      "engrenage/no-zod-classic",
      "engrenage/no-zod-namespace",
      "engrenage/no-zod-namespace",
    ]);
  });

  test("registers the rules it leaves out, for ESLint's rules to turn on", async () => {
    expect(
      await lintedPerformanceRules(
        {
          traits: { published: false },
        },
        {
          "engrenage/no-zod-classic": "error",
        },
      ),
    ).toEqual(["engrenage/no-zod-classic"]);
  });

  test("enables dependency-gated conventions only for declared packages", async () => {
    const zodOnly: Dependencies = {
      hasDependency(name): name is "zod" {
        return name === "zod";
      },
    };

    expect(
      await lintedPerformanceRules({
        traits: { published: true },
        dependencies: zodOnly,
      }),
    ).toEqual([
      "engrenage/no-zod-classic",
      "engrenage/no-zod-namespace",
      "engrenage/no-zod-namespace",
    ]);

    const noDependencies: Dependencies = {
      hasDependency(_name): _name is never {
        return false;
      },
    };

    expect(
      await lintedPerformanceRules({
        traits: { published: true },
        dependencies: noDependencies,
      }),
    ).toEqual([]);
  });

  test("reports test files outside the test directories", async () => {
    expect(await lintedRules("src/misplaced.test.ts")).toEqual([
      "batiment/no-misplaced-tests",
    ]);

    expect(await lintedRules("tests/placed.test.ts")).toEqual([]);
  });

  test("exposes delegated rules whose options projects override key by key", async () => {
    const eslint = new ESLint({
      cwd: root,
      overrideConfigFile: true,
      overrideConfig: [
        ...(await createFixtureConfig(await loadConfig(root), {
          typeAware: false,
        })),
        {
          rules: {
            "engrenage/name-replacements": [
              "error",
              {
                replacements: {
                  err: false,
                },
              },
            ],
          },
        },
      ],
    });

    const [result] = await eslint.lintText(
      "export const env = 1;\n\nexport const err = 2;\n\nexport const e = 3;\n",
      {
        filePath: "src/names.ts",
      },
    );

    expect(
      map(result?.messages ?? [], (message) => {
        return `${message.line}:${message.ruleId}`;
      }),
    ).toEqual(["5:engrenage/name-replacements"]);
  });

  test("lints info rules as warnings and records them in the settings", async () => {
    const configs = await createFixtureConfig(await loadConfig(root), {
      ignore: false,
    });

    const naming = find(configs, (config) => {
      return config.rules?.["engrenage/naming-convention"] !== undefined;
    });

    expect(naming?.rules?.["engrenage/naming-convention"]).toBe("warn");

    expect(naming?.settings?.[infoRulesSetting]).toContain(
      "engrenage/naming-convention",
    );
  });

  test("lints Error subclasses clean in a baseline environment", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "baseline", "type": "module" }',
      "engrenage.config.ts": 'export default { environments: { src: { execution: { syntax: "2026-10" } } } };\n',
      "tsconfig.json": JSON.stringify({
        compilerOptions: { strict: true, module: "nodenext" },
        files: [],
        references: [{ path: "./tsconfig.src.json" }],
      }),
      "tsconfig.src.json": JSON.stringify({
        extends: "./tsconfig.json",
        compilerOptions: {
          target: "ESNext",
          lib: ["es2022"],
          types: [],
        },
        include: ["src"],
      }),
      "src/run.ts": join(
        [
          "class E extends Error {}",
          "export function fail(): never {",
          "  throw new E();",
          "}",
          "export function failText(): never {",
          '  throw "text";',
          "}",
          "",
        ],
        "\n",
      ),
    });

    const eslint = new ESLint({
      cwd: project.root,
      overrideConfigFile: true,
      overrideConfig: await createFixtureConfig(await loadConfig(project.root)),
    });

    const [result] = await eslint.lintFiles(["src/run.ts"]);

    expect(
      map(
        filter(result?.messages ?? [], (message) => {
          return message.ruleId === "@typescript-eslint/only-throw-error";
        }),
        (message) => message.line,
      ),
    ).toEqual([6]);
  });

  test("checks typed rules and resolves aliases through the referenced tsconfig of each environment", async () => {
    const referencesRoot = getFixture("references");

    const eslint = new ESLint({
      cwd: referencesRoot,
      overrideConfigFile: true,
      overrideConfig: [
        ...(await createFixtureConfig(await loadConfig(referencesRoot))),
        {
          rules: {
            "@typescript-eslint/no-unsafe-member-access": "error",
            "import-x/no-unresolved": "error",
            "batiment/import-effects": "off",
            "batiment/role-exports": "off",
          },
        },
      ],
    });

    const results = await eslint.lintFiles([
      "src/runtime.ts",
      "scripts/run.ts",
      "tool.config.ts",
      "tests/runtime.test.ts",
    ]);

    expect(
      map(results, (result) => {
        return [
          relative(referencesRoot, result.filePath),
          ...map(result.messages, (message) => message.ruleId),
        ];
      }),
    ).toEqual([
      ["src/runtime.ts", "@typescript-eslint/no-unsafe-member-access"],
      ["scripts/run.ts"],
      ["tool.config.ts"],
      ["tests/runtime.test.ts"],
    ]);
  });

  test("allows default exports in tool configs", async () => {
    expect(await lintedRules("tool.config.ts")).toEqual([]);
  });

  test("ignores gitignored and generated files", async () => {
    const eslint = await getFixtureLinter();

    expect(await eslint.isPathIgnored("src/ignored.ts")).toBe(true);

    expect(await eslint.isPathIgnored("coverage/report.ts")).toBe(true);

    expect(await eslint.isPathIgnored("tests/unit/fixtures/case.ts")).toBe(
      true,
    );

    expect(await eslint.isPathIgnored("src/violations.ts")).toBe(false);

    const unignored = await getFixtureLinter({
      ignore: false,
    });

    expect(await unignored.isPathIgnored("src/ignored.ts")).toBe(false);
  });

  test("scopes nested gitignore patterns to their own directory", async () => {
    const project = createTemporaryProject({
      "engrenage.config.ts": "export default {};\n",
      "package.json": JSON.stringify({ type: "module" }),
      ".gitignore": "/root.ts\n*.local.ts\n",
      "src/nested/.gitignore": "/skipped.ts\n",
    });

    execFileSync("git", ["init", "--quiet"], {
      cwd: project.root,
      stdio: "pipe",
    });

    const eslint = new ESLint({
      cwd: project.root,
      overrideConfigFile: true,
      overrideConfig: await createFixtureConfig(await loadConfig(project.root)),
    });

    expect(await eslint.isPathIgnored("src/nested/skipped.ts")).toBe(true);

    expect(await eslint.isPathIgnored("src/skipped.ts")).toBe(false);
    expect(await eslint.isPathIgnored("root.ts")).toBe(true);

    expect(await eslint.isPathIgnored("src/nested/root.ts")).toBe(false);

    expect(await eslint.isPathIgnored("src/nested/a.local.ts")).toBe(true);
  });

  test("ignores Git's excludes patterns relative to the repository root, from a subproject too", async () => {
    const repository = createTemporaryProject({
      "app/engrenage.config.ts": "export default {};\n",
      "app/package.json": JSON.stringify({ type: "module" }),
    });

    execFileSync("git", ["init", "--quiet"], {
      cwd: repository.root,
      stdio: "pipe",
    });

    repository.write(
      ".git/info/exclude",
      "scratch/\n/app/src/local/\n/src/top/\n",
    );

    const app = repository.resolve("app");

    const eslint = new ESLint({
      cwd: app,
      overrideConfigFile: true,
      overrideConfig: await createFixtureConfig(await loadConfig(app)),
    });

    expect(await eslint.isPathIgnored("src/scratch/a.ts")).toBe(true);
    expect(await eslint.isPathIgnored("src/local/a.ts")).toBe(true);
    expect(await eslint.isPathIgnored("src/top/a.ts")).toBe(false);
  });

  test("ignores the resolved tests.fixtures globs", async () => {
    const config = await loadConfig(root);

    const eslint = new ESLint({
      cwd: root,
      overrideConfigFile: true,
      overrideConfig: await createFixtureConfig(
        overrideSections(
          config,
          new Map<ConfigKey, unknown>([
            [
              "files",
              {
                ...(await config.resolve("files")),
                fixtures: ["tests/**/data/**"],
              },
            ],
          ]),
        ),
      ),
    });

    expect(await eslint.isPathIgnored("tests/unit/data/case.ts")).toBe(true);

    expect(await eslint.isPathIgnored("tests/unit/fixtures/case.ts")).toBe(
      false,
    );
  });

  test("rejects unknown options", async () => {
    const config = await loadConfig(root);

    await expect(async () => {
      return await createFixtureConfig(config, {
        // @ts-expect-error: removed option
        stylistic: false,
      });
    }).rejects.toThrow("stylistic");
  });

  test("exposes its contract through the local aliases", () => {
    expectTypeOf(createFixtureConfig).parameters.toEqualTypeOf<
      [LoadedConfig, Maybe<Options>?]
    >();

    expectTypeOf(createFixtureConfig).returns.toEqualTypeOf<
      Promise<Config[]>
    >();
  });
});

describe("scopes", () => {
  test("neither lint nor report a file outside the declared environments", async () => {
    const project = createTemporaryProject({
      "engrenage.config.ts": "export default {};\n",
      "package.json": JSON.stringify({ type: "module" }),
      "src/index.ts": "export const a = 1;\n",
      "other/invalid.ts": "var x = ;\n",
    });

    const eslint = new ESLint({
      cwd: project.root,
      overrideConfigFile: true,
      overrideConfig: await createFixtureConfig(await loadConfig(project.root)),
    });

    await expect(
      eslint.calculateConfigForFile("src/index.ts"),
    ).resolves.toMatchObject({
      languageOptions: { parser: expect.anything() },
    });

    const outside = await eslint.calculateConfigForFile("other/invalid.ts");

    expect(outside?.rules ?? {}).toEqual({});
    expect(outside?.languageOptions?.parser).toBeUndefined();
  });
});
