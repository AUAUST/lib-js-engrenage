import { existsSync } from "node:fs";

import { ESLint } from "eslint";
import { describe, expect, test } from "vitest";

import { filter, map } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import { createRolePreset } from "#batiment/roles";
import { enums, schemas, types } from "#project/roles";
import { runSync } from "#project/sync";
import { barrelHeader } from "#tests/constants.ts";
import { createBarrelKit } from "#tests/helpers/createBarrelKit.ts";
import { expectSettledSync } from "#tests/helpers/expectSettledSync.ts";
import { createEslintConfig } from "#tools/eslint";
import { runSyncCheck } from "#workflows/sync/operations/runSyncCheck.ts";
import type { BarrelExport } from "#tools/typescript";

function createSplitKit(rootEntries: Record<string, string>) {
  return createBarrelKit({
    dirs: ["src", "admin"],
    namespaces: {
      panels: {
        children: "domains",
        domains: {
          "*": { public: true },
        },
      },
    },
    files: {
      "src/modules/object/utils/keys.ts": "export function keys() {}\n",
      "admin/panels/guard/utils/isString.ts": "export function isString() {}\n",
      ...rootEntries,
    },
  });
}

describe("barrels sync target", () => {
  test("writes an entry-only domain's entry and a root entry re-exporting it, which sync --check then accepts", async () => {
    const { project, config, sync } = createBarrelKit({
      files: {
        "src/modules/object/utils/keys.ts": "export function keys() {}\n",
        "src/modules/object/utils/hasOwn.ts": "export function hasOwn() {}\n",
        "src/modules/guard/utils/isString.ts": "export function isString() {}\n",
      },
    });

    await sync();

    expect(project.read("src/modules/object/entry.ts")).toBe(
      `${barrelHeader}export { hasOwn } from "#modules/object/utils/hasOwn.ts";
export { keys } from "#modules/object/utils/keys.ts";
export type * from "#modules/object/utils/hasOwn.ts";
export type * from "#modules/object/utils/keys.ts";
`,
    );

    expect(project.read("src/entry.ts")).toBe(
      `${barrelHeader}export * from "#modules/guard/entry.ts";
export * as object from "#modules/object/entry.ts";
`,
    );

    await expectSettledSync(config);
  });

  test("writes the root entry in the first directory re-exporting only that directory's public domains, which sync --check then accepts", async () => {
    const { project, config, sync } = createSplitKit({
      "src/entry.ts": `${barrelHeader}export * as object from "#modules/object/entry.ts";
export * as guard from "#panels/guard/entry.ts";
`,
      "admin/entry.ts": `${barrelHeader}export * as guard from "#panels/guard/entry.ts";\n`,
    });

    await sync();

    expect(project.read("src/entry.ts")).toBe(
      `${barrelHeader}export * as object from "#modules/object/entry.ts";\n`,
    );

    expect(existsSync(project.resolve("admin/entry.ts"))).toBe(false);

    expect(project.read("admin/panels/guard/entry.ts")).toContain(
      "#panels/guard/utils/isString.ts",
    );

    expect(await runSyncCheck(config.context.copy())).toMatchObject({
      ok: true,
    });
  });

  test("removes a generated root entry left in another directory and writes the root entry in the first one, without a shared specifier", async () => {
    const { project, config, sync } = createSplitKit({
      "admin/entry.ts": `${barrelHeader}export * as guard from "#panels/guard/entry.ts";\n`,
    });

    const { src } = await config.resolve("structure");

    expect(
      filter(src?.diagnostics ?? [], ({ code }) => {
        return code === "shared-specifier";
      }),
    ).toEqual([]);

    await sync();

    expect(existsSync(project.resolve("admin/entry.ts"))).toBe(false);

    expect(project.read("src/entry.ts")).toBe(
      `${barrelHeader}export * as object from "#modules/object/entry.ts";\n`,
    );
  });

  test("writes the root entry beside a hand-written `entry.ts` at the root of another directory, keeping it", async () => {
    const entry = 'export * from "#panels/guard/entry.ts";\n';

    const { project, sync } = createSplitKit({ "admin/entry.ts": entry });

    await sync();

    expect(project.read("src/entry.ts")).toBe(
      `${barrelHeader}export * as object from "#modules/object/entry.ts";\n`,
    );

    expect(project.read("admin/entry.ts")).toBe(entry);
  });

  test("keeps a hand-written entry of a domain without `index.ts`", async () => {
    const entry = 'export { keys } from "#modules/object/utils/keys.ts";\n';

    const { project, config, sync } = createBarrelKit({
      files: {
        "src/modules/object/utils/keys.ts": "export function keys() {}\n",
        "src/modules/object/entry.ts": entry,
      },
    });

    await sync();

    expect(project.read("src/modules/object/entry.ts")).toBe(entry);

    await expectSettledSync(config);
  });

  test("lists no .mts module while the environment's moduleExtensions leave it out", async () => {
    const { project, sync } = createBarrelKit({
      files: {
        "src/modules/object/utils/keys.ts": "export function keys() {}\n",
        "src/modules/object/utils/legacy.mts": "export function legacy() {}\n",
      },
    });

    await sync();

    expect(project.read("src/modules/object/entry.ts")).not.toContain("legacy");
  });

  test("orders a barrel mixing export groups as the export order lint wants", async () => {
    const { project, config, sync } = createBarrelKit({
      files: {
        "src/modules/object/utils/keys.ts": "export function keys() {}\n",
        "src/modules/object/utils/keys10.ts": "export function keys10() {}\n",
        "src/modules/object/utils/keys2.ts": "export function keys2() {}\n",
        "src/modules/object/schemas/shape.ts": "export const shape = {};\n",
        "src/modules/object/enums/Kind.ts": "export type Kind = string;\n",
        "src/modules/object/types/Entry.ts": "export interface Entry {}\n",
      },
      roles: [
        schemas({
          exports: "named",
          collected: true,
          public: true,
        }),
        enums({
          exports: { values: "none", types: "named-match" },
          collected: true,
          public: true,
        }),
        types({ collected: true, public: true }),
      ],
    });

    await sync();

    const barrel = project.read("src/modules/object/entry.ts");

    expect(barrel).toBe(
      `${barrelHeader}export { keys2 } from "#modules/object/utils/keys2.ts";
export { keys10 } from "#modules/object/utils/keys10.ts";
export { keys } from "#modules/object/utils/keys.ts";
export type { Kind } from "#modules/object/enums/Kind.ts";
export * from "#modules/object/schemas/shape.ts";
export type * from "#modules/object/types";
export type * from "#modules/object/utils/keys2.ts";
export type * from "#modules/object/utils/keys10.ts";
export type * from "#modules/object/utils/keys.ts";
`,
    );

    const eslint = new ESLint({
      cwd: project.root,
      overrideConfigFile: true,
      overrideConfig: await createEslintConfig(config, { typeAware: false }),
    });

    const [result] = await eslint.lintText(barrel, {
      filePath: project.resolve("src/modules/object/entry.ts"),
    });

    expect(
      filter(result?.messages ?? [], ({ ruleId }) => {
        return ruleId === "engrenage/sort-exports";
      }),
    ).toEqual([]);
  });

  test("exports a domain listing both re-export forms as a namespace and spreads its names", async () => {
    const { project, sync } = createBarrelKit({
      files: {
        "src/modules/guard/utils/isString.ts": "export function isString() {}\n",
      },
      guard: {
        reexport: ["namespace", "flat"],
      },
    });

    await sync();

    expect(project.read("src/entry.ts")).toBe(
      `${barrelHeader}export * from "#modules/guard/entry.ts";
export * as guard from "#modules/guard/entry.ts";
`,
    );
  });

  test("spreads the barrel of a global index role declaring `reexport` from the root entry, and only then", async () => {
    const files = {
      "src/modules/guard/utils/isString.ts": "export function isString() {}\n",
      "src/types/Shape.ts": "export interface Shape {}\n",
    };

    const reexported = createBarrelKit({
      files,
      roles: [types({ index: true, reexport: "flat" })],
    });

    await reexported.sync();

    expect(reexported.project.read("src/entry.ts")).toBe(
      `${barrelHeader}export * from "#modules/guard/entry.ts";
export type * from "#types";
`,
    );

    const unexported = createBarrelKit({
      files,
      roles: [types({ index: true })],
    });

    await unexported.sync();

    expect(unexported.project.read("src/types/index.ts")).toBe(
      `${barrelHeader}export type * from "#types/Shape.ts";\n`,
    );

    expect(unexported.project.read("src/entry.ts")).not.toContain("#types");
  });

  test("fails on two flat domains exporting one name, naming both files", async () => {
    const { config } = createBarrelKit({
      files: {
        "src/modules/object/utils/isString.ts": "export function isString() {}\n",
        "src/modules/guard/utils/isString.ts": "export function isString() {}\n",
      },
      object: {
        reexport: "flat",
      },
    });

    await expect(runSync(config)).rejects.toThrow(
      '"isString" is exported by both src/modules/guard/utils/isString.ts and src/modules/object/utils/isString.ts in src/entry.ts',
    );
  });

  test("lists no test file in a mirror of a role directory, generating no barrel for one holding only tests", async () => {
    const { project, config, sync } = createBarrelKit({
      files: {
        "src/modules/guard/utils/isString.ts": "export function isString() {}\n",
        "src/types/Shape.ts": "export interface Shape {}\n",
        "tests/src/types/Shape.test.ts": "",
      },
      roles: [types({ index: true })],
      tests: {
        mirror: true,
      },
    });

    await sync();

    expect(project.read("src/types/index.ts")).toBe(
      `${barrelHeader}export type * from "#types/Shape.ts";\n`,
    );

    expect(existsSync(project.resolve("tests/src/types/index.ts"))).toBe(false);

    const { global } = await config.resolve("aliases");

    expect(map(global, ({ path }) => path)).not.toContain("tests/src/types");
  });

  test("removes a generated barrel in a role without `index` and leaves it out of the domain's entry in one sync", async () => {
    const { project, sync } = createBarrelKit({
      files: {
        "src/modules/a/utils/isA.ts": "export function isA() {}\n",
        "src/modules/a/utils/index.ts": `${barrelHeader}export { isA } from "#modules/a/utils/isA.ts";\n`,
      },
    });

    await sync();

    expect(existsSync(project.resolve("src/modules/a/utils/index.ts"))).toBe(
      false,
    );

    expect(project.read("src/modules/a/entry.ts")).toBe(
      `${barrelHeader}export { isA } from "#modules/a/utils/isA.ts";
export type * from "#modules/a/utils/isA.ts";
`,
    );
  });

  test("keeps a hand-written `index.ts` in a role without `index` as a module of the domain's entry", async () => {
    const { project, sync } = createBarrelKit({
      files: {
        "src/modules/a/utils/isA.ts": "export function isA() {}\n",
        "src/modules/a/utils/index.ts": "export function index() {}\n",
      },
    });

    await sync();

    expect(project.read("src/modules/a/utils/index.ts")).toBe(
      "export function index() {}\n",
    );

    expect(project.read("src/modules/a/entry.ts")).toContain(
      'from "#modules/a/utils/index.ts";',
    );
  });

  test("re-exports the barrel of an index role from its domain's entry instead of listing the role's modules, which sync --check then accepts", async () => {
    const { project, config, sync } = createBarrelKit({
      files: {
        "src/modules/d/utils/area.ts": "export function area() {}\n",
        "src/modules/d/types/Shape.ts": "export interface Shape {}\n",
        "src/modules/d/types/Point.ts": "export interface Point {}\n",
      },
      roles: [
        types({
          index: true,
          public: true,
          collected: true,
        }),
      ],
    });

    await sync();

    expect(project.read("src/modules/d/types/index.ts")).toBe(
      `${barrelHeader}export type * from "#modules/d/types/Point.ts";
export type * from "#modules/d/types/Shape.ts";
`,
    );

    expect(project.read("src/modules/d/entry.ts")).toBe(
      `${barrelHeader}export { area } from "#modules/d/utils/area.ts";
export type * from "#modules/d/types";
export type * from "#modules/d/utils/area.ts";
`,
    );

    await expectSettledSync(config);
  });

  test("generates a root-only index role's barrel at the environment root only, listing a domain's modules in its entry", async () => {
    const { project, sync } = createBarrelKit({
      files: {
        "src/models/point.ts": "export function point() {}\n",
        "src/modules/d/models/shape.ts": "export function shape() {}\n",
      },
      roles: [
        createRolePreset({
          name: "models",
          index: "root",
          public: true,
          collected: true,
          subpath: "root",
        })(),
      ],
    });

    await sync();

    expect(project.read("src/models/index.ts")).toContain(
      'from "#models/point.ts";',
    );

    expect(existsSync(project.resolve("src/modules/d/models/index.ts"))).toBe(
      false,
    );

    expect(project.read("src/modules/d/entry.ts")).toContain(
      'from "#modules/d/models/shape.ts";',
    );
  });

  test.each([
    [false, 'export * from "#modules/d/guards/strings";'],
    [true, 'export * as strings from "#modules/d/guards/strings";'],
  ])(
    "re-exports a role subdirectory's barrel as a namespace only when the role declares categories (%s)",
    async (categories, reexport) => {
      const { project, sync } = createBarrelKit({
        files: {
          "src/modules/d/guards/strings/isString.ts": "export function isString() {}\n",
        },
        roles: [
          createRolePreset({
            name: "guards",
            index: true,
            categories,
          })(),
        ],
      });

      await sync();

      expect(project.read("src/modules/d/guards/index.ts")).toBe(
        `${barrelHeader}${reexport}\n`,
      );
    },
  );

  test("adds the aliases a contribution returns to the module's entry", async () => {
    const { project, sync } = createBarrelKit({
      files: {
        "src/modules/object/utils/toString.ts": "export function toString() {}\n",
      },
      extensions: [
        {
          name: "shorthands",
          contributes: {
            "barrels.exports": [
              {
                name: "shorthands",
                load() {
                  return toPromise(
                    (_node: unknown, exports: readonly BarrelExport[]) => {
                      return [
                        ...exports,
                        ...map(
                          filter(exports, ({ binding }) => {
                            return binding === "toString";
                          }),
                          (exported) => {
                            return { ...exported, name: "s" };
                          },
                        ),
                      ];
                    },
                  );
                },
              },
            ],
          },
        },
      ],
    });

    await sync();

    expect(project.read("src/modules/object/entry.ts")).toContain(
      'export { toString as s } from "#modules/object/utils/toString.ts";',
    );
  });
});
