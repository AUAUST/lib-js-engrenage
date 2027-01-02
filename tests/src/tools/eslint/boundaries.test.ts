import { describe, expect, test } from "vitest";

import { createRolePreset, entry } from "@auaust/engrenage/roles";

import { createBoundaryLinter } from "#tests/helpers/createBoundaryLinter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const exported = "export const value = 1;\n";

function createNestedLayersProject() {
  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: {
        "#foundation/*": "./src/foundation/*",
        "#project/*": "./src/project/*",
        "#tools/*": "./src/tools/*",
      },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { roles: ${renderCodeRoles(entry())}, structure: { layers: ["foundation", "project", "tools"], namespaces: { project: { layers: ["core", "*"] } } } } };\n`,
    "tsconfig.json": "{}",
    "src/foundation/base/index.ts": exported,
    "src/project/core/index.ts": exported,
    "src/project/extra/index.ts": exported,
    "src/tools/kit/index.ts": exported,
  });
}

function createSpanningProject() {
  const guards = createRolePreset({
    name: "guards",
    public: true,
    collected: true,
  });

  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: {
        "#core/*": "./src/core/*",
        "#guard/*": "./admin/guard/*",
        "#ui/*": "./admin/ui/*",
      },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { dirs: ["src", "admin"], roles: ${renderCodeRoles(entry(), guards())}, structure: { domains: { guard: { collects: ["guards"] } } } } };\n`,
    "tsconfig.json": "{}",
    "src/core/index.ts": exported,
    "src/core/utils/own.ts": exported,
    "src/core/guards/isCore.ts": exported,
    "admin/guard/entry.ts": exported,
    "admin/ui/index.ts": exported,
    "admin/ui/utils/priv.ts": exported,
  });
}

function createRuntimesProject(relation: "peers" | "isolated") {
  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: {
        "#core/*": "./src/core/*",
        "#ui/*": "./admin/ui/*",
        "#cart/*": "./storefront/cart/*",
      },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { dirs: ["src", "admin", "storefront"], roles: ${renderCodeRoles(entry())}, structure: { layers: ["src", "*"], relation: "${relation}", domains: { ui: { public: true } } } } };\n`,
    "tsconfig.json": "{}",
    "src/entry.ts": exported,
    "src/core/index.ts": exported,
    "src/core/utils/own.ts": exported,
    "admin/entry.ts": exported,
    "admin/ui/index.ts": exported,
    "admin/ui/entry.ts": exported,
    "storefront/cart/index.ts": exported,
  });
}

function createQualifiedProject() {
  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: {
        "#admin/ui/*": "./admin/ui/*",
        "#storefront/ui/*": "./storefront/ui/*",
      },
    }),
    "engrenage.config.ts": `export default { preset: "library", src: { dirs: ["src", "admin", "storefront"], roles: ${renderCodeRoles(entry())}, structure: { layers: ["src", "*"] } } };\n`,
    "tsconfig.json": "{}",
    "src/entry.ts": exported,
    "admin/.namespace.json": '{ "qualified": true }',
    "admin/ui/index.ts": exported,
    "storefront/.namespace.json": '{ "qualified": true }',
    "storefront/ui/index.ts": exported,
    "storefront/ui/entry.ts": exported,
  });
}

describe("structure boundaries", () => {
  test("enforces layers, surfaces and sub-domain reach", async () => {
    const lint = await createBoundaryLinter();

    expect(
      await lint(
        "src/foundation/base/index.ts",
        'export { value } from "#project/feature";\n',
      ),
    ).toEqual(["batiment/import-layers"]);

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value as a } from "#foundation/base";\nexport { value as b } from "#project/other";\nexport { value as c } from "#foundation/base/adapters/impl.ts";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value } from "#project/other/utils/priv.ts";\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);

    expect(
      await lint(
        "src/project/feature/inner/utils/deep.ts",
        'export { value } from "#project/feature/utils/own.ts";\n',
      ),
    ).toEqual([]);
  });

  test("names the index.ts of the target domain in a surfaces message", async () => {
    const lint = await createBoundaryLinter();

    const [message] = await lint.messages(
      "src/project/feature/index.ts",
      'export { value } from "#project/other/utils/priv.ts";\n',
    );

    expect(message).toContain("private to `project/other`");

    expect(message).toContain("Import it from `#project/other`");
  });

  test("names the layer order of an upward import", async () => {
    const lint = await createBoundaryLinter();

    const [message] = await lint.messages(
      "src/foundation/base/index.ts",
      'export { value } from "#project/feature";\n',
    );

    expect(message).toContain("foundation < project");
    expect(message).toContain("Move the code down, or inject it");
  });

  test("sends a domain importing its own index to the role module", async () => {
    const lint = await createBoundaryLinter();

    expect(
      await lint.messages(
        "src/project/feature/utils/own.ts",
        'export { value } from "#project/feature";\n',
      ),
    ).toEqual([
      "A module of `project/feature` imports `#project/feature`. Import the role module directly.",
    ]);

    expect(
      await lint.messages(
        "src/project/feature/utils/own.ts",
        'export { value } from "#project/feature/index.ts";\n',
      ),
    ).toContain(
      "A module of `project/feature` imports `#project/feature/index.ts`. Import the role module directly.",
    );
  });

  test("decides layers at the container both sides share", async () => {
    const lint = await createBoundaryLinter(
      "batiment/import-",
      createNestedLayersProject(),
    );

    expect(
      await lint(
        "src/project/core/index.ts",
        'export { value } from "#foundation/base";\n',
      ),
    ).toEqual([]);

    const messages = await lint.messages(
      "src/project/core/index.ts",
      'export { value } from "#tools/kit";\n',
    );

    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain("foundation < project < tools");
  });

  test("checks imports between the directories of one namespace as within one directory", async () => {
    const lint = await createBoundaryLinter(
      "batiment/import-",
      createSpanningProject(),
    );

    expect(
      await lint(
        "src/core/index.ts",
        'export { value } from "#ui/utils/priv.ts";\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);

    expect(
      await lint(
        "admin/ui/index.ts",
        'export { value } from "#core/utils/own.ts";\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);

    expect(
      await lint("src/core/index.ts", 'export { value } from "#ui";\n'),
    ).toEqual([]);

    expect(
      await lint(
        "admin/guard/entry.ts",
        'export * from "#core/guards/isCore.ts";\n',
      ),
    ).toEqual([]);

    const [message] = await lint.messages(
      "admin/guard/entry.ts",
      'export * from "#core/utils/own.ts";\n',
    );

    expect(message).toContain("is a package entry");
  });

  test("orders the directories of one namespace by its root layers", async () => {
    const lint = await createBoundaryLinter(
      "batiment/import-",
      createRuntimesProject("peers"),
    );

    const messages = await lint.messages(
      "src/core/index.ts",
      'export { value } from "#ui";\n',
    );

    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain("src < *");

    expect(
      await lint("admin/ui/index.ts", 'export { value } from "#core";\n'),
    ).toEqual([]);

    expect(
      await lint(
        "admin/ui/index.ts",
        'export { value } from "#core/utils/own.ts";\n',
      ),
    ).toEqual(["batiment/import-surfaces"]);

    expect(
      await lint("admin/ui/index.ts", 'export { value } from "#cart";\n'),
    ).toEqual([]);

    expect(
      await lint("src/entry.ts", 'export { value } from "#ui";\n'),
    ).toEqual(["batiment/import-layers"]);

    expect(
      await lint("admin/entry.ts", 'export { value } from "#core";\n'),
    ).toEqual([]);
  });

  test("keeps the peer directories of an isolated namespace apart, root entries included", async () => {
    const lint = await createBoundaryLinter(
      "batiment/import-",
      createRuntimesProject("isolated"),
    );

    const [message] = await lint.messages(
      "admin/ui/index.ts",
      'export { value } from "#cart";\n',
    );

    expect(message).toContain("peers of the isolated `src`");

    expect(
      await lint("admin/entry.ts", 'export { value } from "#cart";\n'),
    ).toEqual(["batiment/import-layers"]);

    expect(
      await lint("admin/ui/index.ts", 'export { value } from "#core";\n'),
    ).toEqual([]);
  });

  test("tells apart same-named domains of qualified directories, one importing the other's entry as a public entry", async () => {
    const lint = await createBoundaryLinter(
      "batiment/import-",
      createQualifiedProject(),
    );

    expect(
      await lint(
        "admin/ui/index.ts",
        'export { value } from "#storefront/ui/entry.ts";\n',
      ),
    ).toEqual([]);
  });

  test("lets a peer import the constants of a domain", async () => {
    const lint = await createBoundaryLinter();

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value } from "#project/other/constants";\n',
      ),
    ).toEqual([]);
  });

  test("lets a module import another domain's entry as a public entry", async () => {
    const lint = await createBoundaryLinter();

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value } from "#project/other/entry.ts";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/foundation/base/index.ts",
        'export { value } from "#project/other/entry.ts";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/foundation/base/index.ts",
        'import type * as other from "#project/other/entry.ts";\n\nexport type Other = typeof other;\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/other/entry.ts",
        'export { value } from "#project/other";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/entry.ts",
        'export { value as a } from "#project/other/entry.ts";\nexport { value as b } from "#project/feature";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "src/project/feature/index.ts",
        'export { value } from "#entry";\n',
      ),
    ).not.toEqual([]);
  });

  test("names the alias of a relative specifier and reports unknown paths", async () => {
    const lint = await createBoundaryLinter("batiment/import-specifiers");

    expect(
      await lint.messages(
        "src/project/feature/utils/x.ts",
        'export { value } from "./own";\n',
      ),
    ).toEqual(["Import `#project/feature/utils/own.ts` instead of `./own`."]);

    const [unknown] = await lint.messages(
      "src/project/feature/utils/x.ts",
      'export { value } from "#project/missing/index.ts";\n',
    );

    expect(unknown).toContain("reload the editor window");

    expect(
      await lint(
        "src/project/feature/utils/x.ts",
        'export { default } from "#package.json";\n',
      ),
    ).toEqual([]);

    expect(
      await lint(
        "engrenage.config.ts",
        'export { value } from "@auaust/engrenage";\n',
      ),
    ).toEqual([]);
  });

  test("names the unclassified directory holding an unknown path", async () => {
    const lint = await createBoundaryLinter(
      "batiment/import-specifiers",
      createTemporaryProject({
        "package.json": '{ "name": "app", "type": "module" }',
        "engrenage.config.ts": 'export default { traits: { disable: ["published"] }, src: { structure: { layers: ["feature"] } } };\n',
        "tsconfig.json": "{}",
        "src/feature/index.ts": exported,
        "tests/ghost/deep/a.test.ts": "",
      }),
    );

    const [message] = await lint.messages(
      "tests/ghost/deep/a.test.ts",
      'export { value } from "../../../src/feature/index";\n',
    );

    expect(message).toContain("`tests/ghost`");
    expect(message).not.toContain("reload");
  });
});
