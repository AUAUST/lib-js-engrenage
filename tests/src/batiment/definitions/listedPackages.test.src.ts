import { describe, expect, test } from "vitest";

import { filter, find, flat, map } from "@auaust/toolkit/array";
import { entries, isFrozen, record, values } from "@auaust/toolkit/object";

import { loadConfig } from "#project/config";
import { readScopeNamespaces } from "#project/environments";
import { reportStructure } from "#project/structure";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";

const theme = `{
  namespaceKinds: [{ name: "theme-code", level: "described", imports: { "theme-code": "whole" } }],
  environmentPresets: [{ name: "theme", languages: ["json"], namespace: "theme-code" }],
}`;

function loadProject(
  packages: Readonly<Record<string, string>>,
  config = "",
  files: Readonly<Record<string, string>> = {},
) {
  const installed = map(entries(packages), ([name, payload]) => {
    const directory = `node_modules/${name}`;

    return [
      [
        `${directory}/package.json`,
        JSON.stringify({
          name,
          version: "1.0.0",
          type: "module",
          exports: { "./batiment": "./batiment.js" },
        }),
      ],
      [`${directory}/batiment.js`, payload],
    ] as const;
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

  test("checks the directories of a kind against the layout a package supplies for it", async () => {
    const config = await loadProject(
      {
        "@fixtures/blocks": `export default ${blocks};`,
      },
      placedBlocks,
      {
        "src/header/settings.ts": "export const a = 1;",
        "src/header/stray.ts": "export const a = 1;",
      },
    );

    const { diagnostics } = await reportStructure(config);

    expect(
      filter(diagnostics, ({ severity }) => severity === "error"),
    ).toMatchObject([
      { code: "unclassified-file", files: ["src/header/stray.ts"] },
    ]);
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

  test("leaves the package's data as it is", async () => {
    const config = await loadProject({
      "@fixtures/theme": `const definitions = { ...${blocks}, ...${theme} };
globalThis.themeDefinitions = definitions;
globalThis.statedDefinitions = structuredClone(definitions);
export default definitions;`,
    });

    await config.resolve("namespaceKinds");

    await config.resolve("environmentPresets");

    await config.resolve("environmentRoles");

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
