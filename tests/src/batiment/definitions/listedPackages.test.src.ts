import { describe, expect, test } from "vitest";

import { filter, find, flat, map, sort } from "@auaust/toolkit/array";
import { entries, isFrozen, record, values } from "@auaust/toolkit/object";

import { loadConfig } from "#project/config";
import { readEnvironments, readScopeNamespaces } from "#project/environments";
import { reportStructure } from "#project/structure";
import { listMappedNamespaces } from "#project/structure/operations/listMappedNamespaces.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createProjectLinter } from "#tests/helpers/createProjectLinter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";

const theme = `{
  namespaceKinds: [{ name: "theme-code", level: "described", imports: { "theme-code": "whole" } }],
  environmentPresets: [{ name: "theme", languages: ["json"], namespace: "theme-code" }],
}`;

function installPackage(name: string, payload: string) {
  const directory = `node_modules/${name}`;

  return {
    [`${directory}/package.json`]: JSON.stringify({
      name,
      version: "1.0.0",
      type: "module",
      exports: { "./batiment": "./batiment.js" },
    }),
    [`${directory}/batiment.js`]: payload,
  };
}

function loadProject(
  packages: Readonly<Record<string, string>>,
  config = "",
  files: Readonly<Record<string, string>> = {},
) {
  const installed = map(entries(packages), ([name, payload]) => {
    return entries(installPackage(name, payload));
  });

  const { root } = hostMetalbrain(
    createTemporaryProject({
      "package.json": '{"type":"module"}',
      ".config/engrenage.ts": `export default { extensions: ${JSON.stringify(
        map(entries(packages), ([name]) => {
          return name;
        }),
      )}, ${config} };`,
      "layout/theme.json": "{}",
      "sections/header.json": "{}",
      ...record(flat(installed)),
      ...files,
    }),
  );

  return loadConfig(root, { reporter: createTestReporter() });
}

const blocks = `{
  namespaceKinds: [{ name: "blocks", level: "enforced", structure: "roles", layout: "sections" }],
  environmentPresets: [{ name: "blocks", languages: ["typescript"], namespace: "blocks" }],
  layouts: [{
    nature: "recursive",
    name: "sections",
    roles: [{ name: "settings", file: "settings.ts", purpose: "Settings." }],
    node: { label: "section", description: "one directory per section" },
  }],
  roles: [
    { name: "schemas", purpose: "Schemas.", defaultIn: ["blocks"], exports: { values: "named" } },
    { name: "snippets", purpose: "Snippets." },
  ],
}`;

const pages = `{
  ...${theme},
  namespaces: [
    { name: "pages", title: "the theme's pages", preset: "theme", dirs: ["pages"] },
    { name: "partials", title: "the theme's partials", preset: "theme", dirs: ["partials"] },
    { name: "translations", title: "the theme's translations", preset: "data", kind: "theme-code", dirs: ["translations"] },
    { name: "manifest", title: "the theme's manifest", preset: "theme", files: ["theme.json"] },
  ],
}`;

const placedBlocks = 'src: { kind: "blocks" }, scripts: { dirs: ["scripts"] }';

describe("structure definitions of listed packages", () => {
  test("gives a package's role by default to the kinds it names", async () => {
    const config = await loadProject(
      {
        "@fixtures/blocks": `export default ${blocks};`,
      },
      placedBlocks,
      {
        "src/schemas/a.ts": "export const a = 1;",
        "scripts/a.ts": "export const a = 1;",
      },
    );

    const { src: placed, scripts } = await config.resolve("environmentRoles");

    expect(placed?.roles["schemas"]).toMatchObject({
      purpose: "Schemas.",
      exports: { values: "named" },
    });

    expect(placed?.roles).not.toHaveProperty("snippets");
    expect(scripts?.roles).not.toHaveProperty("schemas");
  });

  test("lets a metafile enable a package's role by name", async () => {
    const config = await loadProject(
      {
        "@fixtures/blocks": `export default ${blocks};`,
      },
      "",
      {
        "src/.namespace.json": '{ "roles": { "enable": ["snippets"] } }',
        "src/feature/snippets/a.ts": "export const a = 1;",
        "src/feature/schemas/a.ts": "export const a = 1;",
      },
    );

    const { facts } = await reportStructure(config);

    const roles = map(
      facts.structure.src?.root.children[0]?.children ?? [],
      ({ path, role }) => [path, role],
    );

    expect(roles).toContainEqual(["src/feature/snippets", "snippets"]);
    expect(roles).not.toContainEqual(["src/feature/schemas", "schemas"]);
  });

  test("checks each directory a preset places against the layout its kind names", async () => {
    const config = await loadProject(
      {
        "@fixtures/blocks": `export default ${blocks};`,
      },
      'environments: { pages: { preset: "blocks", dirs: ["pages", "widgets"] } }',
      {
        "pages/header/settings.ts": "export const a = 1;",
        "pages/header/stray.ts": "export const a = 1;",
        "widgets/menu/settings.ts": "export const a = 1;",
        "widgets/menu/stray.ts": "export const a = 1;",
      },
    );

    const { diagnostics } = await reportStructure(config);

    expect(
      sort(
        flat(
          map(
            filter(diagnostics, ({ code }) => code === "unclassified-file"),
            ({ files }) => {
              return files ?? [];
            },
          ),
        ),
      ),
    ).toEqual(["pages/header/stray.ts", "widgets/menu/stray.ts"]);

    const linted = find(
      await readEnvironments(config),
      ({ entry }) => entry.name === "pages",
    );

    expect(linted?.environment.globs).toContain("widgets/**/*.ts");
  });

  test("lints a namespace a preset places by the roles its kind gives", async () => {
    const { lint } = await createProjectLinter(
      'export default { extensions: ["@fixtures/blocks"], environments: { pages: { preset: "blocks", dirs: ["pages"] } } };',
      {
        ...installPackage("@fixtures/blocks", `export default ${blocks};`),
        "pages/schemas/a.ts": "export default 1;\n",
        "stray/schemas/a.ts": "export default 1;\n",
      },
    );

    expect(
      await lint("pages/schemas/a.ts", "batiment/role-exports"),
    ).toHaveLength(1);

    expect(await lint("stray/schemas/a.ts", "batiment/role-exports")).toEqual(
      [],
    );
  });

  test("reads the metafiles and maps the files of a workspace's namespace a preset places", async () => {
    const config = await loadProject(
      {
        "@fixtures/blocks": `export default ${blocks};`,
      },
      'workspaces: { globs: { "apps/*": { name: "{dir}" } } }',
      {
        "apps/shop/package.json": '{"name":"shop","type":"module"}',
        "apps/shop/.workspace.json": '{ "environments": { "pages": { "preset": "blocks", "dirs": ["pages"], "purpose": "Pages." } } }',
        "apps/shop/pages/.namespace.json": '{ "roles": { "enable": ["snippets"] } }',
        "apps/shop/pages/snippets/a.ts": "export const a = 1;",
        "apps/shop/pages/header/.domain.json": '{ "purpose": "Header." }',
        "apps/shop/pages/header/settings.ts": "export const a = 1;",
      },
    );

    const mapped = await listMappedNamespaces(config);

    const pages = find(mapped, ({ id }) => id === "apps/shop/pages");

    expect(pages?.roles?.roles).toHaveProperty("schemas");

    expect(pages?.structure.root).toMatchObject({
      purpose: "Pages.",
      children: [
        { path: "apps/shop/pages/header", purpose: "Header." },
        { path: "apps/shop/pages/snippets", role: "snippets" },
      ],
    });
  });

  test("keeps the purpose of a registration whose metafile sets a structured kind", async () => {
    const config = await loadProject(
      {},
      'environments: { vendor: { preset: "foreign", dirs: ["vendor"], purpose: "Vendored code." } }',
      {
        "vendor/.namespace.json": '{ "kind": "src" }',
        "vendor/feature/index.ts": "export const a = 1;",
      },
    );

    const { facts } = await reportStructure(config);

    expect(facts.structure["vendor"]?.root.purpose).toBe("Vendored code.");
  });

  test("warns of an unknown field nested in a package's layout", async () => {
    const config = await loadProject({
      "@fixtures/blocks": 'export default { layouts: [{ nature: "recursive", name: "sections", node: { label: "a", description: "b" }, roles: [{ name: "settings", later: true }] }] };',
    });

    expect(config.context.findings()).toContainEqual(
      expect.objectContaining({
        kind: "unknown",
        source: "@fixtures/blocks",
        message: expect.stringContaining("later") as unknown,
      }),
    );
  });

  test("refuses a malformed role, naming its package", async () => {
    await expect(
      loadProject({
        "@fixtures/blocks": 'export default { roles: [{ name: "schemas", nesting: "deep" }] };',
      }),
    ).rejects.toThrow(/@fixtures\/blocks[\s\S]*nesting/u);
  });

  test("refuses one role name two packages define, naming both", async () => {
    const payload = 'export default { roles: [{ name: "schemas" }] };';

    await expect(
      loadProject({ "@fixtures/blocks": payload, "@fixtures/other": payload }),
    ).rejects.toThrow(
      /schemas[\s\S]*@fixtures\/blocks[\s\S]*@fixtures\/other/u,
    );
  });

  test("refuses a role or layout name an inline entry also defines, naming both", async () => {
    await expect(
      loadProject({
        "@fixtures/blocks": 'export default { roles: [{ name: "constants" }], layouts: [{ nature: "derived", name: "mirror", from: "counterparts" }] };',
      }),
    ).rejects.toThrow(
      /project\/roles and @fixtures\/blocks both define the role "constants"[\s\S]*@auaust\/batiment and @fixtures\/blocks both define the layout "mirror"/u,
    );
  });

  test("gives the directories a project places the kind and rights a package states", async () => {
    const config = await loadProject(
      {
        "@fixtures/theme": `export default ${theme};`,
      },
      'environments: { layout: { preset: "theme", dirs: ["layout"] }, sections: { preset: "theme", dirs: ["sections"] } }',
    );

    const namespaces = await readScopeNamespaces(config);

    for (const name of ["layout", "sections"]) {
      expect(namespaces[name]).toMatchObject({
        dirs: [name],
        kind: {
          name: "theme-code",
          imports: { "theme-code": "whole" },
        },
      });
    }
  });

  test("places the namespaces a package states, without config from the project", async () => {
    const config = await loadProject(
      {
        "@fixtures/theme": `export default ${pages};`,
      },
      "",
      {
        "pages/home.json": "{}",
        "partials/menu.json": "{}",
        "translations/en.json": "{}",
        "theme.json": "{}",
      },
    );

    const namespaces = await readScopeNamespaces(config);

    const kind = {
      name: "theme-code",
      imports: { "theme-code": "whole" },
    };

    for (const name of ["pages", "partials", "translations"]) {
      expect(namespaces[name]).toMatchObject({
        active: true,
        dirs: [name],
        kind,
      });
    }

    expect(namespaces["manifest"]).toMatchObject({
      active: true,
      dirs: [],
      rootFiles: ["theme.json"],
      kind,
    });

    const context = await config.resolve("structure.context");

    const { tree } = await context.discover();

    expect(
      find(tree.scopes["."]?.namespaces ?? [], ({ id }) => {
        return id === "pages";
      })?.title,
    ).toBe("the theme's pages");
  });

  test("lets the project's environments override a package's placement", async () => {
    const config = await loadProject(
      {
        "@fixtures/theme": `export default ${pages};`,
      },
      'environments: { pages: { dirs: ["theme/pages"], purpose: "Pages." }, partials: { preset: "foreign" } }',
      {
        "theme/pages/home.json": "{}",
        "partials/menu.json": "{}",
      },
    );

    const namespaces = await readScopeNamespaces(config);

    expect(namespaces["pages"]).toMatchObject({
      active: true,
      dirs: ["theme/pages"],
      kind: { name: "theme-code" },
    });

    expect(namespaces["partials"]?.kind.name).toBe("foreign");
  });

  test("changes nothing in a scope lacking a placement's directories", async () => {
    async function read(payload: string) {
      const config = await loadProject({
        "@fixtures/theme": `export default ${payload};`,
      });

      const { diagnostics } = await reportStructure(config);

      const namespaces = filter(
        entries(await readScopeNamespaces(config)),
        ([, { active }]) => active,
      );

      return {
        diagnostics,
        namespaces: map(namespaces, ([name]) => name),
        mapped: map(await listMappedNamespaces(config), ({ id }) => id),
        files: await config.resolve("files"),
        aliases: await config.resolve("aliases"),
      };
    }

    expect(await read(pages)).toEqual(await read(theme));
  });

  test("refuses a namespace another contributor places, naming both", async () => {
    const payload = `export default ${pages};`;

    await expect(
      loadProject({
        "@fixtures/theme": payload,
        "@fixtures/other": 'export default { namespaces: [{ name: "pages", title: "pages", preset: "data", kind: "data", dirs: ["other"] }] };',
      }),
    ).rejects.toThrow(/pages[\s\S]*@fixtures\/theme[\s\S]*@fixtures\/other/u);

    await expect(
      loadProject({
        "@fixtures/theme": 'export default { namespaces: [{ name: "data", title: "data", preset: "data", kind: "data", dirs: ["pages"] }] };',
      }),
    ).rejects.toThrow(
      /project\/environments and @fixtures\/theme both define the top-level namespace "data"/u,
    );
  });

  test("lets a package place a name of the Shopify theme's once the project leaves that one out", async () => {
    const config = await loadProject(
      {},
      'extensions: [{ "@fixtures/theme": true, "tools/shopify/theme/preset": { namespacePlacements: { sections: false } } }]',
      installPackage(
        "@fixtures/theme",
        `export default { ...${theme}, namespaces: [{ name: "sections", title: "the theme's sections", preset: "theme", dirs: ["sections"] }] };`,
      ),
    );

    const { sections } = await readScopeNamespaces(config);

    expect(sections).toMatchObject({
      active: true,
      kind: { name: "theme-code" },
    });
  });

  test("refuses a placement whose preset and itself name no kind", async () => {
    const config = await loadProject({
      "@fixtures/theme": 'export default { namespaces: [{ name: "pages", title: "pages", preset: "data", dirs: ["pages"] }] };',
    });

    await expect(readScopeNamespaces(config)).rejects.toThrow(
      /"pages"[\s\S]*no namespace kind/u,
    );
  });

  test("leaves the package's data as it is", async () => {
    const config = await loadProject({
      "@fixtures/theme": `const definitions = { ...${blocks}, ...${pages} };
globalThis.themeDefinitions = definitions;
globalThis.statedDefinitions = structuredClone(definitions);
export default definitions;`,
    });

    await config.resolve("namespaceKinds");

    await config.resolve("environmentPresets");

    await config.resolve("environmentRoles");

    await readScopeNamespaces(config);

    const { themeDefinitions, statedDefinitions } = (
      globalThis as unknown as {
        themeDefinitions: Record<
          string,
          { imports?: object; exports?: object }[]
        >;
        statedDefinitions: object;
      }
    );

    expect(themeDefinitions).toEqual(statedDefinitions);

    for (const list of values(themeDefinitions)) {
      expect(isFrozen(list)).toBe(false);
      expect(isFrozen(list[0])).toBe(false);
    }

    expect(isFrozen(themeDefinitions["namespaceKinds"]?.[0]?.imports)).toBe(
      false,
    );

    expect(isFrozen(themeDefinitions["roles"]?.[0]?.exports)).toBe(false);
  });

  test("warns of a field the slot does not know, naming it", async () => {
    const config = await loadProject({
      "@fixtures/theme": `export default { namespaceKinds: [{ name: "theme-code", level: "described", later: true }] };`,
    });

    expect(config.context.findings()).toContainEqual(
      expect.objectContaining({
        kind: "unknown",
        severity: "warning",
        source: "@fixtures/theme",
        message: expect.stringContaining("later") as unknown,
      }),
    );
  });

  test("leaves out a field only engrenage's slot takes, naming it and the package", async () => {
    const config = await loadProject({
      "@fixtures/theme": `export default { namespaceKinds: [{ name: "theme-code", level: "described", variants: [] }] };`,
    });

    const kinds = await config.resolve("namespaceKinds");

    const kind = find(kinds, ({ name }) => name === "theme-code");

    expect(kind).toStrictEqual({ name: "theme-code", level: "described" });

    expect(config.context.findings()).toContainEqual(
      expect.objectContaining({
        kind: "unknown",
        severity: "warning",
        source: "@fixtures/theme",
        message: expect.stringContaining("variants") as unknown,
      }),
    );
  });

  test("refuses one name two packages define, naming both", async () => {
    const payload = `export default ${theme};`;

    await expect(
      loadProject({ "@fixtures/theme": payload, "@fixtures/other": payload }),
    ).rejects.toThrow(
      /theme-code[\s\S]*@fixtures\/theme[\s\S]*@fixtures\/other/u,
    );
  });
});
