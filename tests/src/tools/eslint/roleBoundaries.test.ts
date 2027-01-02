import { describe, expect, test } from "vitest";

import { createRolePreset, entry } from "@auaust/engrenage/roles";

import { createBoundaryLinter } from "#tests/helpers/createBoundaryLinter.ts";
import { createBoundaryProject } from "#tests/helpers/createBoundaryProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const exported = "export const value = 1;\n";

function createConfigRoleProject(strict: boolean) {
  const config = createRolePreset({
    name: "config",
    strict,
    roles: [
      { name: "schemas", file: "*Schema.ts" },
      { name: "definers", file: "define*Config.ts" },
    ],
  });

  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${renderCodeRoles(entry(), config())} } };\n`,
    "tsconfig.json": "{}",
    "src/feature/index.ts": exported,
    "src/feature/config/featureSchema.ts": exported,
    "src/feature/config/helper.ts": exported,
  });
}

function createDerivedDefinerProject() {
  const config = createRolePreset({
    name: "config",
    strict: true,
    roles: [{ name: "definers", file: "define<domain>Config.ts" }],
  });

  const roles = renderCodeRoles(entry(), config());

  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${roles} } };\n`,
    "tsconfig.json": "{}",
    "src/tools/vite/index.ts": exported,
    "src/tools/vite/config/defineviteConfig.ts": exported,
  });
}

function createBarrelProject() {
  const conventions = createRolePreset({
    name: "conventions",
    exports: "default",
    index: true,
  });

  const assets = createRolePreset({
    name: "assets",
    accepts: "*.json",
  });

  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: {
        "#foundation/*": "./src/foundation/*",
        "#project/*": "./src/project/*",
      },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${renderCodeRoles(entry(), conventions(), assets())}, structure: { layers: ["foundation", "project"] } } };\n`,
    "tsconfig.json": "{}",
    "src/foundation/base/index.ts": exported,
    "src/project/feature/index.ts": exported,
    "src/project/feature/utils/index.ts": "export const index = 1;\n",
    "src/project/feature/conventions/first.ts": "export default 1;\n",
    "src/project/feature/assets/index.ts": exported,
    "src/project/other/index.ts": exported,
  });
}

function createCollectedProject() {
  const collected = createRolePreset({
    name: "collected",
    file: "collected.ts",
    exports: "default",
    public: true,
    collected: true,
  });

  const shared = createRolePreset({ name: "shared", public: true });

  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: { "#project/*": "./src/project/*" },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${renderCodeRoles(entry(), collected(), shared())}, structure: { layers: ["project"] } } };\n`,
    "tsconfig.json": "{}",
    "src/project/feature/index.ts": exported,
    "src/project/other/index.ts": exported,
    "src/project/other/inner/index.ts": exported,
    "src/project/other/inner/collected.ts": "export default 1;\n",
    "src/project/other/inner/shared/value.ts": exported,
  });
}

// @debt clones `createCollectedProject`'s project setup (jscpd); the boundary fixtures want a shared builder taking roles and files
function createCollectingEntryProject() {
  const guards = createRolePreset({
    name: "guards",
    public: true,
    collected: true,
  });

  const shared = createRolePreset({ name: "shared", public: true });

  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: { "#modules/*": "./src/modules/*" },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${renderCodeRoles(entry(), guards(), shared())}, structure: { namespaces: { modules: { children: "domains", domains: { guard: { collects: ["guards"] } } } } } } };\n`,
    "tsconfig.json": "{}",
    "src/modules/a/index.ts": exported,
    "src/modules/a/guards/isA.ts": exported,
    "src/modules/a/shared/value.ts": exported,
    "src/modules/b/index.ts": exported,
    "src/modules/b/guards/isB.ts": exported,
    "src/modules/guard/entry.ts": exported,
  });
}

describe("role boundaries", () => {
  test("keeps an app's non-public roles private to their domain", async () => {
    const lint = await createBoundaryLinter(
      "batiment/import-",
      createBoundaryProject({
        preset: "app",
        files: {
          "src/project/a/index.ts": exported,
          "src/project/a/operations/run.ts": exported,
          "src/project/a/errors/failure.ts": exported,
          "src/project/b/index.ts": exported,
          "src/project/feature/inner/errors/failure.ts": exported,
        },
      }),
    );

    const [message] = await lint.messages(
      "src/project/b/index.ts",
      'export { value } from "#project/a/operations/run.ts";\n',
    );

    expect(message).toContain("private to");

    expect(
      await lint(
        "src/project/b/index.ts",
        'export { value } from "#project/a/errors/failure.ts";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/b/index.ts",
        'export { value } from "#project/feature/inner/errors/failure.ts";\n',
      ),
    ).toEqual([]);
  });

  test("makes a role a domain lists in its publicRoles importable in that domain's subtree only", async () => {
    const lint = await createBoundaryLinter(
      "batiment/import-",
      createBoundaryProject({
        files: {
          "src/project/other/.domain.json": '{ "publicRoles": ["utils"] }',
        },
      }),
    );

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value } from "#project/other/utils/priv.ts";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/other/index.ts",
        'export { value } from "#project/feature/utils/own.ts";\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);
  });

  test("reaches a collected role inside a sub-domain past its parent's surface", async () => {
    const lint = await createBoundaryLinter(
      "batiment/import-",
      createCollectedProject(),
    );

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { default } from "#project/other/inner/collected";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value } from "#project/other/inner/shared/value.ts";\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);
  });

  test("lets an entry re-export the roles its domain collects from every domain, and only those", async () => {
    const lint = await createBoundaryLinter(
      "batiment/import-",
      createCollectingEntryProject(),
    );

    expect(
      await lint(
        "src/modules/guard/entry.ts",
        'export * from "#modules/a/guards/isA.ts";\nexport * from "#modules/b/guards/isB.ts";\n',
      ),
    ).toEqual([]);

    const [message] = await lint.messages(
      "src/modules/guard/entry.ts",
      'export * from "#modules/a/shared/value.ts";\n',
    );

    expect(message).toContain("is a package entry");
  });

  test("gives utils the reach of their domain, at runtime and type-only", async () => {
    const lint = await createBoundaryLinter();

    expect(
      await lint(
        "src/project/feature/utils/own.ts",
        'export type { value } from "#project/other";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/feature/utils/own.ts",
        'export { value } from "#project/other";\n',
      ),
    ).toEqual([]);
  });

  test("enforces role contracts", async () => {
    const lint = await createBoundaryLinter("batiment/role-");

    expect(
      await lint(
        "src/project/feature/utils/index.ts",
        "export const value = 1;\n",
      ),
    ).toEqual(["batiment/role-exports"]);

    expect(
      await lint(
        "src/project/feature/utils/two.ts",
        "export const one = 1;\nexport const two = 2;\n",
      ),
    ).toEqual(["batiment/role-exports"]);

    expect(
      await lint(
        "src/project/feature/utils/isString.ts",
        'export interface IsStringOptions {\n  strict: boolean;\n}\n\nexport function isString(value: unknown): value is string {\n  return typeof value === "string";\n}\n',
      ),
    ).toEqual([]);

    expect(
      await lint.messages(
        "src/project/feature/utils/isString.ts",
        "export const isString = 1;\nexport const other = 2;\n",
      ),
    ).toEqual([
      "A module of utils exports only the value `isString`, named after the file, and no default export.",
    ]);
  });

  test("treats a file named like the index file as a module of a role without index", async () => {
    const barrel = "If this file is intended as a barrel, enable `index` on the role.";

    const lint = await createBoundaryLinter("batiment/", createBarrelProject());

    const utils = "src/project/feature/utils/index.ts";

    expect(await lint(utils, "export const index = 1;\n")).toEqual([]);

    expect(
      await lint(utils, 'export { value as index } from "#foundation/base";\n'),
    ).toEqual([]);

    for (const source of [
      "export const other = 1;\n",
      "export const index = 1;\nexport const other = 2;\n",
      'export * from "#foundation/base";\n',
    ]) {
      const [message] = await lint.messages(utils, source);

      expect(message).toContain(barrel);
    }

    expect(
      await lint(
        "src/project/feature/conventions/index.ts",
        'export { default as first } from "#project/feature/conventions/first.ts";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/feature/conventions/index.ts",
        "export const value = 1;\n",
      ),
    ).toEqual(["batiment/index-declarations"]);

    expect(
      await lint(
        "src/project/other/index.ts",
        'export { index } from "#project/feature/utils/index.ts";\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);

    expect(await lint("src/project/feature/assets/index.ts", exported)).toEqual(
      ["batiment/role-contracts"],
    );

    expect(await lint("src/project/feature/utils/entry.ts", exported)).toEqual([
      "batiment/role-exports",
    ]);

    expect(
      await lint(
        "src/project/feature/utils/entry.ts",
        "export const entry = 1;\n",
      ),
    ).toEqual([]);
  });

  test("keeps domain indexes and role barrels free of work at import, entries exempt", async () => {
    const lint = await createBoundaryLinter(
      "batiment/index-declarations",
      createBarrelProject(),
    );

    const work = "export default createThing();\n";

    expect(await lint.messages("src/project/feature/index.ts", work)).toEqual([
      expect.stringContaining(
        "effectful-evaluation role the package exposes as a subpath",
      ),
    ]);

    expect(await lint("src/project/feature/entry.ts", work)).toEqual([]);

    expect(await lint("src/project/feature/entry.ts", exported)).toEqual([]);

    expect(
      await lint("src/project/feature/conventions/index.ts", exported),
    ).toEqual(["batiment/index-declarations"]);

    expect(
      await lint(
        "src/project/feature/conventions/index.ts",
        'export { default } from "#project/feature/conventions/first.ts";\n',
      ),
    ).toEqual([]);
  });

  test("accepts at a strict role's root only the files its nested roles name", async () => {
    const helper = "src/feature/config/helper.ts";
    const schema = "src/feature/config/featureSchema.ts";

    const strict = await createBoundaryLinter(
      "batiment/role-contracts",
      createConfigRoleProject(true),
    );

    const [message] = await strict.messages(helper, exported);

    expect(message).toContain("*Schema.ts, define*Config.ts");
    expect(await strict(schema, exported)).toEqual([]);

    const loose = await createBoundaryLinter(
      "batiment/role-contracts",
      createConfigRoleProject(false),
    );

    expect(await loose(helper, exported)).toEqual([]);
  });

  test("names in a strict message the root files a callback derives for the location", async () => {
    const strict = await createBoundaryLinter(
      "batiment/role-contracts",
      createDerivedDefinerProject(),
    );

    const [message] = await strict.messages(
      "src/tools/vite/config/defineViteConfiguration.ts",
      exported,
    );

    expect(message).toContain("only defineviteConfig.ts;");

    expect(
      await strict("src/tools/vite/config/defineviteConfig.ts", exported),
    ).toEqual([]);
  });

  test("lets a global role reach domains' surfaces only with import type", async () => {
    const project = createBoundaryProject();

    project.write("src/types/Shape.ts", "export type Shape = 1;\n");

    const lint = await createBoundaryLinter("batiment/import-", project);

    expect(
      await lint(
        "src/types/Shape.ts",
        'import type { value as a } from "#project/other";\nimport type { value as b } from "#project/other/constants";\nexport type Shape = [typeof a, typeof b];\n',
      ),
    ).toEqual([]);

    expect(
      await lint.messages(
        "src/types/Shape.ts",
        'import { value } from "#project/other";\nexport type Shape = typeof value;\n',
      ),
    ).toEqual([
      "`types/Shape.ts` belongs to a global role; global roles import domains only with `import type`.",
    ]);

    expect(
      await lint(
        "src/types/Shape.ts",
        'import type { value } from "#project/other/utils/priv.ts";\nexport type Shape = typeof value;\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);
  });
});
