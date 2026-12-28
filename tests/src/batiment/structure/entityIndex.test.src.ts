import { fileURLToPath } from "node:url";

import { describe, expect, test, vi } from "vitest";

import { find, flat } from "@auaust/toolkit/array";

import { createRolePreset } from "#batiment/roles";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { constants, entrypoint, errors, index, utils } from "#project/roles";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const config = createRolePreset({
  name: "config",
  effects: "confined",
  roles: [
    {
      name: "schemas",
      file: "*Schema.ts",
      effects: "confined",
    },
    {
      name: "definers",
      file: "define*Config.ts",
      effects: "effectful",
    },
  ],
});

const element = createRolePreset({
  name: "element",
  file: "*-*.ts",
  effects: "confined",
  optIn: true,
});

const repositoryRoot = fileURLToPath(new URL("../../../../", import.meta.url));

const staticDefiners = JSON.stringify("define*Config.ts");

const conventions = createRolePreset({
  name: "conventions",
  exports: "default",
  index: true,
});

function renderRoles(indexFile: string, definers: string) {
  const roles = JSON.stringify([
    index({ file: [indexFile] }),
    entrypoint(),
    constants(),
    errors(),
    utils(),
    config(),
    conventions(),
    element(),
  ]);

  return roles.replace(staticDefiners, () => definers);
}

async function createIndex(indexFile = "index.ts", definers = staticDefiners) {
  const project = createTemporaryProject({
    "package.json": '{ "name": "library", "type": "module" }',
    "tsconfig.json": "{}",
    "engrenage.config.ts": `export default { preset: "library", environments: { src: { execution: { globals: "node", syntax: 24 } } }, src: { roles: ${renderRoles(indexFile, definers)}, structure: { layers: ["foundation", "project"] } }, tests: { mirror: true } };\n`,
    "vitest.config.ts": "",
    "root.ts": "",
    "src/entry.ts": "",
    "src/foundation/base/index.ts": "",
    "src/project/feature/index.ts": "",
    "src/project/feature/entry.ts": "",
    "src/project/feature/constants.ts": "",
    "src/project/feature/utils/own.ts": "",
    "src/project/feature/errors/Failure.ts": "",
    "src/project/feature/config/featureSchema.ts": "",
    "src/project/feature/config/defineFeatureConfig.ts": "",
    "src/project/feature/config/helper.ts": "",
    "src/project/feature/config/setupFeature.ts": "",
    "src/project/feature/conventions/index.ts": "",
    "src/project/feature/conventions/main.ts": "",
    "src/project/feature/utils/main.ts": "",
    "src/project/.namespace.json": '{ "roles": { "enable": ["element"] } }',
    "src/project/feature/probe-el.ts": "",
    "src/foundation/base/probe-el.ts": "",
    "tests/x.test.src.ts": "",
    "tests/src/project/feature/utils/own.test.ts": "",
  });

  return indexProject(project.root);
}

async function indexProject(root: string) {
  const config = await loadConfig(root);

  return config.resolve("entities");
}

function createWorkspaceProject() {
  return createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module", "private": true }',
    "tsconfig.json": "{}",
    "engrenage.config.ts": 'export default { environments: { src: { execution: { globals: "node", syntax: 24 } } }, workspaces: { globs: { theme: { name: "theme" } } } };\n',
    "src/feature/index.ts": "",
    "theme/package.json": '{ "name": "theme", "type": "module", "private": true }',
    "theme/.workspace.json": '{ "purpose": "The theme." }',
    "theme/src/cart/index.ts": "",
    "theme/src/cart/utils/total.ts": "",
    "theme/vitest.config.ts": "",
    "theme/tests/src/cart/utils/total.test.ts": "",
  });
}

describe("createEntityIndex", () => {
  test("places a role module in its domain, role and layer, with the domain's surface", async () => {
    const index = await createIndex();

    expect(index.entityOf("src/project/feature/utils/own.ts")).toMatchObject({
      namespace: "src",
      domain: "project/feature",
      role: "utils",
      lineage: [
        {
          path: ".",
          kind: "namespace",
          layers: undefined,
        },
        {
          path: "src",
          kind: "directory",
          layers: ["foundation", "project"],
        },
        {
          path: "src/project",
          kind: "namespace",
          layer: 1,
        },
        {
          path: "src/project/feature",
          kind: "domain",
        },
      ],
      surface: [
        "#project/feature",
        "#project/feature/errors/*.ts",
        "#project/feature/constants",
        "library/feature/constants",
        "library/feature",
      ],
    });
  });

  test("gives a file directly in a domain its file role, and a test its variant", async () => {
    const index = await createIndex();

    expect(index.entityOf("src/project/feature/constants.ts")).toMatchObject({
      role: "constants",
      fileRole: "constants",
      environment: "src",
    });

    expect(index.entityOf("tests/x.test.src.ts")).toMatchObject({
      namespace: "tests",
      variant: "src",
      environment: "tests",
    });
  });

  test("gives a test file in a mirror of a role directory no role", async () => {
    const index = await createIndex();

    expect(
      index.entityOf("tests/src/project/feature/utils/own.test.ts"),
    ).toMatchObject({
      kind: "mirror",
      variant: "plain",
      role: undefined,
      fileRole: undefined,
      contract: undefined,
      effects: undefined,
      public: false,
    });
  });

  test("gives a file at a role's root the nested role its name matches, else the role", async () => {
    const index = await createIndex();

    expect(
      index.entityOf("src/project/feature/config/featureSchema.ts"),
    ).toMatchObject({
      role: "config/schemas",
      effects: { evaluation: "confined", invocation: "confined" },
    });

    expect(
      index.entityOf("src/project/feature/config/defineFeatureConfig.ts"),
    ).toMatchObject({
      role: "config/definers",
      effects: { evaluation: "effectful", invocation: "effectful" },
    });

    expect(
      index.entityOf("src/project/feature/config/helper.ts"),
    ).toMatchObject({
      role: "config",
      effects: { evaluation: "confined", invocation: "confined" },
    });
  });

  test("matches a nested role's root files against its globs with their placeholders filled for the location", async () => {
    const index = await createIndex(
      "index.ts",
      JSON.stringify(["define<domain>Config.ts", "setup<Domain>.ts"]),
    );

    expect(
      index.entityOf("src/project/feature/config/definefeatureConfig.ts"),
    ).toMatchObject({ role: "config/definers" });

    expect(
      index.entityOf("src/project/feature/config/setupFeature.ts"),
    ).toMatchObject({ role: "config/definers" });

    expect(
      index.entityOf("src/project/feature/config/defineFeatureConfig.ts"),
    ).toMatchObject({ role: "config" });
  });

  test("names each definer of engrenage after its domain", async () => {
    const index = await indexProject(repositoryRoot);

    expect(
      index.entityOf("src/tools/vite/config/defineViteConfig.ts"),
    ).toMatchObject({ role: "config/definers" });

    expect(
      index.entityOf("src/workflows/config/config/defineConfig.ts"),
    ).toMatchObject({ role: "config/definers" });

    expect(
      index.entityOf("src/tools/vite/config/defineViteConfiguration.ts"),
    ).toMatchObject({ role: "config" });
  });

  test("gives a file the opt-in role its enclosing namespace enables, and no role outside that namespace", async () => {
    const index = await createIndex();

    expect(index.entityOf("src/project/feature/probe-el.ts")).toMatchObject({
      role: "element",
      fileRole: "element",
      effects: { evaluation: "confined", invocation: "confined" },
    });

    expect(index.entityOf("src/foundation/base/probe-el.ts")).toMatchObject({
      role: undefined,
      fileRole: undefined,
    });
  });

  test.each([
    {
      place: "its config entry",
      structure: '{ domains: { ui: { roles: { enable: ["element"] } } } }',
      files: {},
    },
    {
      place: "its metafile",
      structure: "{}",
      files: {
        "src/ui/.domain.json": '{ "roles": { "enable": ["element"] } }',
      },
    },
  ])(
    "gives the root and subtree of a domain the opt-in role $place enables, as the structure does",
    async ({ structure, files }) => {
      const project = createTemporaryProject({
        "package.json": '{ "name": "project", "type": "module" }',
        "tsconfig.json": "{}",
        "engrenage.config.ts": `export default { src: { roles: ${renderRoles("index.ts", staticDefiners)}, structure: ${structure} } };\n`,
        "src/ui/index.ts": "",
        "src/ui/root-el.ts": "",
        "src/ui/button/index.ts": "",
        "src/ui/button/nested-el.ts": "",
        "src/other/index.ts": "",
        "src/other/outer-el.ts": "",
        ...files,
      });

      const config = await loadConfig(project.root);

      const index = await config.resolve("entities");

      const { src } = await config.resolve("structure");

      const ui = find(src?.root.children, ({ name }) => name === "ui");
      const button = find(ui?.children, ({ name }) => name === "button");
      const other = find(src?.root.children, ({ name }) => name === "other");

      expect(index.entityOf("src/ui/root-el.ts")?.role).toBe("element");
      expect(ui?.roleFiles).toHaveProperty("element");

      expect(index.entityOf("src/ui/button/nested-el.ts")?.role).toBe(
        "element",
      );

      expect(button?.roleFiles).toHaveProperty("element");

      expect(index.entityOf("src/other/outer-el.ts")?.role).toBeUndefined();
      expect(other?.roleFiles).not.toHaveProperty("element");
    },
  );

  test("has no entity for a file in a directory the walk never saw, outside a role", async () => {
    const index = await createIndex();

    expect(index.entityOf("src/project/feature/unseen/x.ts")).toBeUndefined();
  });

  test("gives a role's barrel only to the index file of a role with index", async () => {
    const renamed = await createIndex("main.ts");

    expect(
      renamed.entityOf("src/project/feature/conventions/main.ts"),
    ).toMatchObject({ role: "conventions", fileRole: "index" });

    expect(
      renamed.entityOf("src/project/feature/conventions/index.ts"),
    ).toMatchObject({ role: "conventions", fileRole: undefined });

    expect(renamed.entityOf("src/project/feature/utils/main.ts")).toMatchObject(
      { role: "utils", fileRole: undefined },
    );
  });

  test("keeps the file roles of a domain's index and entry", async () => {
    const index = await createIndex();

    expect(index.entityOf("src/project/feature/index.ts")).toMatchObject({
      role: "index",
      fileRole: "index",
    });

    expect(index.entityOf("src/project/feature/entry.ts")).toMatchObject({
      role: "entrypoint",
      fileRole: "entrypoint",
    });
  });

  test("classifies a root file of the tooling environment by its role, and no other root file", async () => {
    const index = await createIndex();

    expect(index.entityOf("vitest.config.ts")).toMatchObject({
      namespace: "tooling",
      role: "evaluated",
      effects: { evaluation: "effectful", invocation: "effectful" },
    });

    expect(index.entityOf(".config/engrenage.ts")).toMatchObject({
      namespace: "tooling",
      role: "evaluated",
    });

    expect(index.entityOf("root.ts")).toBeUndefined();
  });

  test("places a workspace's files in its scope, top-level namespaces and environments", async () => {
    const index = await indexProject(createWorkspaceProject().root);

    expect(index.entityOf("theme/src/cart/utils/total.ts")).toMatchObject({
      scope: "theme",
      namespace: "theme/src",
      domain: "cart",
      role: "utils",
      environment: "src",
    });

    expect(index.structureOf("theme/src/cart/index.ts")?.dirs).toEqual([
      "theme/src",
    ]);

    expect(index.specifierOf("theme/src/cart/index.ts")).toBe("#cart");

    expect(
      index.entityOf("theme/tests/src/cart/utils/total.test.ts"),
    ).toMatchObject({
      scope: "theme",
      namespace: "theme/tests",
      variant: "plain",
    });

    expect(index.entityOf("theme/vitest.config.ts")).toMatchObject({
      scope: "theme",
      namespace: "theme/tooling",
      role: "evaluated",
    });

    expect(index.entityOf("src/feature/index.ts")).toMatchObject({
      scope: ".",
      namespace: "src",
      domain: "feature",
    });
  });

  test("walks only the scope of the file it describes", async () => {
    const config = await loadConfig(createWorkspaceProject().root);

    const context = await config.resolve("structure.context");

    const walk = vi.spyOn(context, "walk");

    const entities = await config.resolve("entities.scopes");

    await entities.entityOf("src/feature/index.ts");

    expect(flat(walk.mock.calls)).not.toContain("theme");

    expect(await entities.entityOf("theme/src/cart/index.ts")).toMatchObject({
      namespace: "theme/src",
    });
  });
});
