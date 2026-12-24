import { fileURLToPath } from "node:url";

import { describe, expect, test, vi } from "vitest";

import { entries } from "@auaust/toolkit/object";

import { workflowTimeout } from "#tests/constants.ts";
import { getFixture } from "#tests/helpers/getFixture.ts";
import { recordLoadedModules } from "#tests/helpers/recordLoadedModules.ts";

// @debt fixed budget for cold module loading and whole-project work under machine load (BL-c2ca61)
vi.setConfig({ testTimeout: workflowTimeout });

const repositoryRoot = fileURLToPath(new URL("../../../../", import.meta.url));

const allowed = /\/(?:extension|constants)\.ts$/u;

const definers = {
  eslint: "#tools/eslint/config/defineEslintConfig",
  prettier: "#tools/prettier/config/definePrettierConfig",
  tsdown: "#tools/tsdown/config/defineTsdownConfig",
  vite: "#tools/vite/config/defineViteConfig",
};

async function recordLoadedFiles(
  script: string,
  setup?: string,
): Promise<string[]> {
  const urls = await recordLoadedModules(script, setup);

  return urls
    .filter((url) => url.startsWith("file:"))
    .map((url) => fileURLToPath(url).slice(repositoryRoot.length));
}

function within(files: readonly string[], directory: string, except?: string) {
  return files.filter((file) => {
    return (
      file.startsWith(directory) &&
      (except === undefined || !file.startsWith(except))
    );
  });
}

// @debt asserts which modules load, an implementation detail, instead of behaviour (BL-9f2b2c)
describe("lazy loading", () => {
  test("loads only the extensions and constants of the domains a config reads through its registry", async () => {
    const files = await recordLoadedFiles(
      `const { loadConfig } = await import("#project/config");\nconst config = await loadConfig(${JSON.stringify(getFixture("projects/external"))}, { searchParents: false });\nconfig.context.registry.list("slots");`,
    );

    expect(files).toContain("src/tools/git/extension.ts");

    const checked = [
      ...within(files, "src/tools/"),
      ...within(files, "src/workflows/", "src/workflows/builtins/"),
      ...within(files, "src/project/", "src/project/config/"),
    ];

    expect(checked.filter((file) => !allowed.test(file))).toEqual([]);
  });

  test("loads no tool engine while locating the file resources", async () => {
    const files = await recordLoadedFiles(
      `const { loadConfig } = await import("#project/config");\nconst config = await loadConfig(${JSON.stringify(getFixture("projects/external"))}, { searchParents: false });\nawait config.resolve("resources");`,
    );

    const engines = /^src\/tools\/[^/]+\/(?:setup|adapters|plugins|conventions|rules)\/|(?:^|\/)node_modules\/(?:eslint|prettier|tsdown|vite|jscpd)\//u;

    expect(files.filter((file) => engines.test(file))).toEqual([]);
  });

  test("loads neither structure lint nor the TypeScript compiler while resolving a project's structure", async () => {
    const files = await recordLoadedFiles(
      `const { loadConfig } = await import("#project/config");\nconst config = await loadConfig(${JSON.stringify(getFixture("eslint"))}, { searchParents: false });\nawait Promise.all([config.resolve("environments"), config.resolve("effects"), config.resolve("structure")]);\nawait config.context.registry.contributions("eslint.packs", config);`,
    );

    expect(files).toEqual(
      expect.arrayContaining([
        "src/batiment/typescript/index.ts",
        "src/batiment/typescript/utils/listTypescriptExtensions.ts",
      ]),
    );

    expect(
      files.filter((file) => {
        return /^src\/batiment\/typescript\/lint\/|(?:^|\/)node_modules\/typescript\//u.test(
          file,
        );
      }),
    ).toEqual([]);
  });

  test("loads no ESLint module while importing the ESLint role presets", async () => {
    const files = await recordLoadedFiles(
      `await import("#tools/eslint/roles/entry.ts");`,
    );

    expect(files).toContain("src/tools/eslint/roles/operations/extension.ts");

    expect(
      files.filter((file) => {
        return /(?:^|\/)node_modules\/(?:[^/]+\/)?eslint[^/]*\//u.test(file);
      }),
    ).toEqual([]);
  });

  test("loads no gate run while listing the gate steps", async () => {
    const activation = `const { loadConfig } = await import("#project/config");\nconst config = await loadConfig(${JSON.stringify(getFixture("projects/external"))}, { searchParents: false });\nawait config.resolve("environments.languages");`;

    const files = await recordLoadedFiles(
      'await config.context.registry.contributions("gate.steps", config);',
      activation,
    );

    const contributors = [
      ...within(files, "src/tools/"),
      ...within(files, "src/workflows/"),
      ...within(files, "src/project/structure/"),
    ];

    expect(
      contributors.filter((file) => file.includes("/operations/")),
    ).toEqual([]);
  });

  test.each(entries(definers))(
    "loads no other tool's engine with the %s definer",
    async (tool, definer) => {
      const files = await recordLoadedFiles(
        `await import(${JSON.stringify(definer)});`,
      );

      expect(files).toContain(`src/${definer.slice(1)}.ts`);

      const foreign = within(files, "src/tools/", `src/tools/${tool}/`);

      expect(foreign.filter((file) => !allowed.test(file))).toEqual([]);
    },
  );
});
