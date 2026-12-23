import { fileURLToPath } from "node:url";

import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { entrypoint, operations, ports } from "#project/roles";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";
import { listAdvisoryMessages } from "#tools/eslint/operations/listAdvisoryMessages.ts";

function sourcePath(path: string): string {
  return fileURLToPath(new URL(`../../../../${path}`, import.meta.url));
}

async function createProject(settings = 'preset: "library"') {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      devDependencies: { eslint: "*" },
      imports: { "#project/*": "./src/project/*" },
    }),
    "tsconfig.json": JSON.stringify({
      extends: sourcePath("data/tsconfig/base.json"),
      include: ["src"],
    }),
    "engrenage.config.ts": `export default { ${settings}, src: { roles: ${renderCodeRoles(
      entrypoint(),
      operations(),
      ports({ name: "contracts" }),
      ports({
        name: "shapes",
        docs: "standard",
        roles: [ports({ name: "strict", docs: "spec" })],
      }),
    )}, structure: { layers: ["project"] } } };\n`,
    "eslint.config.ts": `import { defineEslintConfig } from ${JSON.stringify(sourcePath("src/tools/eslint/index.ts"))};\n\nexport default defineEslintConfig();\n`,
    "src/project/feature/index.ts": 'export { exposed } from "#project/feature/utils/exposed.ts";\nexport { local, renamed } from "#project/feature/utils/local.ts";\nexport { bounds, upper } from "#project/feature/utils/bounds.ts";\nexport { default as fallback } from "#project/feature/utils/fallback.ts";\nexport { overloaded } from "#project/feature/utils/overloaded.ts";\nexport { bare } from "#project/feature/utils/bare.ts";\nexport { grouped } from "#project/feature/utils/grouped.ts";\nexport { asserted } from "#project/feature/utils/asserted.ts";\nexport { flagged } from "#project/feature/utils/flagged.ts";\nexport type * from "#project/feature/ports/Store.ts";\nexport { internal } from "#project/feature/operations/internal.ts";\nexport { configure } from "#project/feature/utils/configure.ts";\nexport type * from "#project/feature/types/Strings.ts";\nexport type * from "#project/feature/types/Moment.ts";\n',
    "src/project/feature/entry.ts": 'export { exposed, local, renamed, bounds, upper, fallback, overloaded, bare, grouped, asserted, flagged, configure } from "#project/feature/index.ts";\nexport type { Store, Strings, Moment } from "#project/feature/index.ts";\n',
    "src/project/feature/utils/local.ts": "function local(): number {\n  return 1;\n}\n\n/**\n * Returns two.\n */\nfunction documented(): number {\n  return 2;\n}\n\nexport { local, documented as renamed };\n",
    "src/project/feature/utils/bounds.ts": "export const { bounds, limits: [upper] } = { bounds: 0, limits: [1] };\n",
    "src/project/feature/utils/fallback.ts": "const fallback = 1;\n\nexport default fallback;\n",
    "src/project/feature/ports/Store.ts": "export interface Store {\n  /**\n   * Returns `undefined` when the key is missing.\n   */\n  get(key: string): string | undefined;\n  set(key: string, value: string): void;\n}\n",
    "src/project/feature/contracts/Cache.ts": "export interface Cache {\n  clear(): void;\n}\n",
    "src/project/feature/shapes/Point.ts": "export interface Point {\n  x: number;\n}\n",
    "src/project/feature/shapes/strict/Line.ts": "export interface Line {}\n",
    "src/project/feature/utils/exposed.ts": "export function exposed(): number {\n  return 1;\n}\n",
    "src/project/feature/utils/overloaded.ts": "/**\n * Echoes its input.\n */\nexport function overloaded(value: string): string;\nexport function overloaded(value: number): number;\nexport function overloaded(value: boolean): boolean;\nexport function overloaded(value: unknown): unknown {\n  return value;\n}\n",
    "src/project/feature/utils/bare.ts": "export function bare(value: string): string;\nexport function bare(value: number): number;\nexport function bare(value: unknown): unknown {\n  return value;\n}\n",
    "src/project/feature/utils/grouped.ts": "/**\n * Echoes its input.\n */\nfunction grouped(value: string): string;\nfunction grouped(value: number): number;\nfunction grouped(value: unknown): unknown {\n  return value;\n}\n\nexport { grouped };\n",
    "src/project/feature/utils/asserted.ts": "/**\n * @throws {TypeError} when the value is no string.\n */\nexport function asserted(value: unknown): asserts value is string {}\n",
    "src/project/feature/utils/flagged.ts": "/**\n * @experimental\n * @privateRemarks Kept for the next release.\n */\nexport function flagged(): void {}\n",
    "src/project/feature/operations/internal.ts": "export function internal(): number {\n  return 1;\n}\n",
    "src/project/feature/ports/Shop.ts": 'import type { Store } from "#project/feature/ports/Store.ts";\n\n/**\n * A named store.\n */\nexport interface Shop extends Store {\n  get(key: string): string | undefined;\n  name: string;\n}\n',
    "src/project/feature/types/Moment.ts": "export type Moment = Date;\n",
    "src/project/feature/types/Strings.ts": "export type Strings = readonly string[];\n",
    "src/project/feature/utils/configure.ts": "/**\n * Applies the settings.\n */\nexport function configure(options: {\n  /**\n   * Whether output is quiet.\n   */\n  quiet?: boolean;\n  depth: number;\n  nested: { flag: boolean };\n}): void {}\n",
    "src/project/feature/utils/hidden.ts": "export function hidden(): number {\n  return 1;\n}\n",
  });

  mockCwd(project.root);

  const config = await loadConfig(project.root);

  return async (file: string, rule = "engrenage/documented") => {
    const messages = await listAdvisoryMessages(config, project.resolve(file));

    return messages
      .filter(({ ruleId }) => ruleId === rule)
      .map(({ line, message }) => {
        return { line, message };
      });
  };
}

function required(name: string): string {
  return `\`${name}\` is user-facing: document what its signature cannot state.`;
}

describe("docs.documented", () => {
  test(
    "report undocumented user-facing declarations of info-tier files",
    async () => {
      const list = await createProject();

      expect(await list("src/project/feature/utils/exposed.ts")).toEqual([
        { line: 1, message: required("exposed") },
      ]);

      expect(await list("src/project/feature/utils/hidden.ts")).toEqual([]);

      expect(await list("src/project/feature/utils/overloaded.ts")).toEqual([]);

      expect(await list("src/project/feature/utils/grouped.ts")).toEqual([]);

      expect(await list("src/project/feature/utils/asserted.ts")).toEqual([]);

      expect(await list("src/project/feature/utils/flagged.ts")).toEqual([
        { line: 5, message: required("flagged") },
      ]);

      expect(await list("src/project/feature/utils/bare.ts")).toEqual([
        { line: 1, message: required("bare") },
      ]);

      expect(await list("src/project/feature/utils/local.ts")).toEqual([
        { line: 12, message: required("local") },
      ]);

      expect(
        (await list("src/project/feature/utils/bounds.ts")).map(
          ({ message }) => {
            return message;
          },
        ),
      ).toEqual([required("bounds"), required("upper")]);

      expect(await list("src/project/feature/utils/fallback.ts")).toEqual([
        { line: 3, message: required("default") },
      ]);

      expect(await list("src/project/feature/types/Strings.ts")).toEqual([]);

      expect(await list("src/project/feature/types/Moment.ts")).toEqual([]);

      expect(await list("src/project/feature/ports/Store.ts")).toEqual([]);
    },
    binaryTimeout,
  );

  test(
    "report undocumented inline options members, nested ones included",
    async () => {
      const list = await createProject();

      expect(await list("src/project/feature/utils/configure.ts")).toEqual([
        {
          line: 9,
          message: "`depth` configures `configure`: document what it changes.",
        },
        {
          line: 10,
          message: "`nested` configures `configure`: document what it changes.",
        },
        {
          line: 10,
          message: "`flag` configures `configure.nested`: document what it changes.",
        },
      ]);
    },
    binaryTimeout,
  );

  test(
    "read the surface reach from the published trait",
    async () => {
      const published = await createProject();

      expect(
        await published("src/project/feature/operations/internal.ts"),
      ).toEqual([]);

      const unpublished = await createProject(
        'preset: "library", traits: { disable: ["published"] }',
      );

      expect(
        await unpublished("src/project/feature/operations/internal.ts"),
      ).toEqual([{ line: 1, message: required("internal") }]);
    },
    binaryTimeout,
  );
});

describe("docs.docRequired", () => {
  test(
    "report undocumented module exports and interface members of warn-tier files, whatever the tier's name",
    async () => {
      const list = await createProject();

      expect(
        await list(
          "src/project/feature/ports/Store.ts",
          "engrenage/doc-required",
        ),
      ).toEqual([
        { line: 1, message: required("Store") },
        { line: 6, message: required("set") },
      ]);

      expect(
        await list(
          "src/project/feature/contracts/Cache.ts",
          "engrenage/doc-required",
        ),
      ).toEqual([
        { line: 1, message: required("Cache") },
        { line: 2, message: required("clear") },
      ]);

      expect(
        await list(
          "src/project/feature/ports/Shop.ts",
          "engrenage/doc-required",
        ),
      ).toEqual([{ line: 8, message: required("name") }]);

      expect(
        await list(
          "src/project/feature/shapes/Point.ts",
          "engrenage/doc-required",
        ),
      ).toEqual([]);

      expect(
        await list(
          "src/project/feature/shapes/strict/Line.ts",
          "engrenage/doc-required",
        ),
      ).toEqual([{ line: 1, message: required("Line") }]);

      expect(
        await list(
          "src/project/feature/utils/exposed.ts",
          "engrenage/doc-required",
        ),
      ).toEqual([]);
    },
    binaryTimeout,
  );
});
