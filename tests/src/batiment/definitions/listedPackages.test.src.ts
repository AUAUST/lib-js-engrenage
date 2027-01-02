import { describe, expect, test } from "vitest";

import { find, flat, map } from "@auaust/toolkit/array";
import { entries, isFrozen, record, values } from "@auaust/toolkit/object";

import { loadConfig } from "#project/config";
import { readScopeNamespaces } from "#project/environments";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";

const theme = `{
  namespaceKinds: [{ name: "theme-code", level: "described", imports: { "theme-code": "whole" } }],
  environmentPresets: [{ name: "theme", languages: ["json"], namespace: "theme-code" }],
}`;

function loadProject(packages: Readonly<Record<string, string>>, config = "") {
  const files = map(entries(packages), ([name, payload]) => {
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
      ...record(flat(files)),
    }),
  );

  return loadConfig(root, { reporter: createTestReporter() });
}

describe("structure definitions of listed packages", () => {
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
      "@fixtures/theme": `const definitions = ${theme};
globalThis.themeDefinitions = definitions;
globalThis.statedDefinitions = structuredClone(definitions);
export default definitions;`,
    });

    await config.resolve("namespaceKinds");

    await config.resolve("environmentPresets");

    const { themeDefinitions, statedDefinitions } = (
      globalThis as unknown as {
        themeDefinitions: Record<string, { imports?: object }[]>;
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
