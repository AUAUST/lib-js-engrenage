import { assert, describe, expect, test } from "vitest";

import { filter, find, join } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { createRolePreset } from "#batiment/roles";
import { types } from "#project/roles";
import { barrelHeader } from "#tests/constants.ts";
import { createBarrelKit } from "#tests/helpers/createBarrelKit.ts";
import { createBarrelRenderer } from "#tools/typescript/operations/createBarrelRenderer.ts";
import { planBarrels } from "#tools/typescript/operations/planBarrels.ts";
import { loadValidatedConfig } from "#workflows/config";

describe("barrels of collected roles", () => {
  test("lists a role collected from every domain in an entry declaring `collects`, besides its own modules", async () => {
    const { project, sync } = createBarrelKit({
      files: {
        "src/modules/a/utils/isA.ts": "export function isA() {}\n",
        "src/modules/b/utils/isB.ts": "export function isB() {}\n",
        "src/modules/guard/utils/isNull.ts": "export function isNull() {}\n",
      },
      guard: {
        collects: ["utils"],
      },
    });

    await sync();

    expect(project.read("src/modules/guard/entry.ts")).toBe(
      `${barrelHeader}export { isA } from "#modules/a/utils/isA.ts";
export { isB } from "#modules/b/utils/isB.ts";
export { isNull } from "#modules/guard/utils/isNull.ts";
export type * from "#modules/a/utils/isA.ts";
export type * from "#modules/b/utils/isB.ts";
export type * from "#modules/guard/utils/isNull.ts";
`,
    );

    expect(project.read("src/modules/a/entry.ts")).toBe(
      `${barrelHeader}export { isA } from "#modules/a/utils/isA.ts";
export type * from "#modules/a/utils/isA.ts";
`,
    );
  });

  test("re-exports the barrel of a collected role with a root-only subpath from its domain's entry", async () => {
    const { project, sync } = createBarrelKit({
      files: {
        "src/modules/d/models/shape.ts": "export function shape() {}\n",
      },
      roles: [
        createRolePreset({
          name: "models",
          index: true,
          public: true,
          collected: true,
          subpath: "root",
        })(),
      ],
    });

    await sync();

    expect(project.read("src/modules/d/entry.ts")).toContain(
      'export * from "#modules/d/models";',
    );
  });

  test("lists in an entry declaring `collects` a collected role enabled only by another namespace", async () => {
    const { project, sync } = createBarrelKit({
      files: {
        "src/x/a/guards/isA.ts": "export function isA() {}\n",
        "src/x/b/guards/isB.ts": "export function isB() {}\n",
        "src/modules/guard/utils/isNull.ts": "export function isNull() {}\n",
      },
      guard: {
        collects: ["guards"],
      },
      roles: [
        createRolePreset({
          name: "guards",
          public: true,
          collected: true,
          optIn: true,
        })(),
      ],
      namespaces: {
        x: {
          children: "domains",
          roles: {
            enable: ["guards"],
          },
          domains: {
            "*": { public: true },
          },
        },
      },
    });

    await sync();

    expect(project.read("src/modules/guard/entry.ts")).toBe(
      `${barrelHeader}export { isNull } from "#modules/guard/utils/isNull.ts";
export * from "#x/a/guards/isA.ts";
export * from "#x/b/guards/isB.ts";
export type * from "#modules/guard/utils/isNull.ts";
`,
    );
  });

  test("reports a `collects` naming a private role with its option, dropping the role", async () => {
    const { config } = createBarrelKit({
      files: {
        "src/modules/guard/types/Guard.ts": "export type Guard = unknown;\n",
      },
      guard: {
        collects: ["types"],
      },
      roles: [types({ public: false })],
    });

    const { src } = await config.resolve("structure");

    const [diagnostic, ...others] = filter(
      src?.diagnostics ?? [],
      ({ code }) => code === "collected-role-not-public",
    );

    expect(others).toEqual([]);

    expect(diagnostic).toMatchObject({
      blocking: true,
      message: "src/modules/guard collects the role types, which is not a public collected role of its environment; dropping it from its collects",
    });

    expect(diagnostic?.config?.path.slice(-2)).toEqual(["guard", "collects"]);
  });

  test("lists engrenage's built-in extensions in its collecting entry under their domain names", async () => {
    const config = await loadValidatedConfig();

    const structure = await config.resolve("structure");

    const [plans, render] = await awaitAll([
      planBarrels(config, structure),
      createBarrelRenderer(config),
    ]);

    const plan = find(plans, ({ file }) => {
      return file === "src/workflows/builtins/entry.ts";
    });

    assert(plan !== undefined);

    const { lines } = await render(plan, new Map());

    expect(new Set(lines).size).toBe(lines.length);

    expect(lines).toContain(
      'export { default as projectGenerators } from "#project/generators/extension";',
    );

    expect(lines).toContain(
      'export { default as projectBuild } from "#project/build/extension";',
    );

    expect(lines).toContain(
      'export { default as toolsShopifyTheme } from "#tools/shopify/theme/extension";',
    );

    expect(join(lines, "\n")).not.toContain("roles/operations/extension");
  });
});
