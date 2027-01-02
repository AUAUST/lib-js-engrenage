import { describe, expect, test } from "vitest";

import {
  components,
  entry,
  testfixtures,
  testsetup,
} from "@auaust/engrenage/roles";
import { filter, find, first, map } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { flattenStructure } from "#tests/helpers/flattenStructure.ts";
import { loadStructure } from "#tests/helpers/loadStructure.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const sourceRoles = renderCodeRoles(entry(), components());

const testsRoles = renderCodeRoles(testfixtures(), testsetup());

describe("namespaces spanning several directories", () => {
  function createInterscriptProject(
    structure: string,
    extra: Record<string, string> = {},
  ) {
    return createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": `export default { preset: "library", src: { dirs: ["src", "admin", "storefront"], roles: ${sourceRoles}, structure: ${structure} } };\n`,
      "src/.namespace.json": '{ "layers": ["shopify", "*"] }',
      "src/shopify/index.ts": "",
      "src/core/index.ts": "",
      "admin/.namespace.json": '{ "purpose": "The App Home UI.", "layers": ["*", "ui"] }',
      "admin/entry.ts": "",
      "admin/ui/index.ts": "",
      "admin/ui/entry.ts": "",
      "storefront/cart/index.ts": "",
      ...extra,
    });
  }

  test("hold one directory node per directory, each described by its own metafile, under config keys applying in every directory", async () => {
    const project = createInterscriptProject(
      '{ purpose: "The app.", domains: { ui: { purpose: "The UI." }, shopify: { purpose: "Shopify." } } }',
    );

    const { src } = await loadStructure(project.root);

    expect(src!.root).toMatchObject({
      kind: "namespace",
      purpose: "The app.",
    });

    expect(src!.root.children).toMatchObject([
      {
        path: "src",
        name: "src",
        kind: "directory",
        source: "metadata",
        layers: ["shopify", "*"],
        children: [{ path: "src/core" }, { path: "src/shopify" }],
      },
      {
        path: "admin",
        name: "admin",
        kind: "directory",
        purpose: "The App Home UI.",
        layers: ["*", "ui"],
        roleFiles: {
          entrypoint: ["admin/entry.ts"],
        },
        children: [
          {
            path: "admin/ui",
            public: true,
            purpose: "The UI.",
          },
        ],
      },
      {
        path: "storefront",
        name: "storefront",
        kind: "directory",
        source: "inferred",
        children: [{ path: "storefront/cart" }],
      },
    ]);

    const [sourceDirectory] = src!.root.children;

    expect(sourceDirectory?.children[1]).toMatchObject({
      purpose: "Shopify.",
      layer: 0,
    });

    expect(src!.root.roleFiles).toBeUndefined();

    expect(src!.unreached).toEqual([]);

    expect(
      filter(src!.diagnostics, ({ code }) => startsWith(code, "metafile-")),
    ).toEqual([]);
  });

  test("fail on `children` set on the namespace root", async () => {
    const project = createInterscriptProject('{ children: "domains" }');

    const { src } = await loadStructure(project.root);

    expect(
      filter(src!.diagnostics, ({ code }) => {
        return code === "directories-root-children";
      }),
    ).toMatchObject([
      {
        blocking: true,
        config: { path: ["src", "structure", "children"] },
      },
    ]);

    expect(src!.root.childKind).toBeUndefined();
  });

  test("order directories by root `layers`, failing on an entry naming no directory", async () => {
    const project = createInterscriptProject(
      '{ layers: ["src", "*", "shop"] }',
    );

    const { src } = await loadStructure(project.root);

    expect(src!.root.children).toMatchObject([
      { path: "src", layer: 0 },
      { path: "admin", layer: 1 },
      { path: "storefront", layer: 1 },
    ]);

    expect(
      filter(src!.diagnostics, ({ code }) => {
        return code === "unknown-directory-layer";
      }),
    ).toMatchObject([
      {
        blocking: true,
        message: expect.stringContaining("naming shop,"),
        config: { path: ["src", "structure", "layers"] },
      },
    ]);
  });

  test("fail on a domain path or a root role directory held in two unqualified directories, naming both at the topmost one", async () => {
    const project = createInterscriptProject("{}", {
      "src/cart/index.ts": "",
      "admin/cart/index.ts": "",
      "admin/cart/line/index.ts": "",
      "storefront/cart/line/index.ts": "",
      "admin/components/Panel.tsx": "",
      "src/components/Button.tsx": "",
      "storefront/.namespace.json": '{ "qualified": true }',
      "storefront/components/Cart.tsx": "",
      "src/index.html": "",
      "admin/index.html": "",
    });

    const { src } = await loadStructure(project.root);

    expect(
      filter(src!.diagnostics, ({ code }) => code === "shared-structure-path"),
    ).toMatchObject([
      {
        blocking: true,
        path: "src/cart",
        files: ["src/cart", "admin/cart"],
      },
      {
        blocking: true,
        path: "src/components",
        files: ["src/components", "admin/components"],
        message: expect.stringContaining("qualified"),
      },
    ]);
  });

  test("address the members of a qualified directory under its name, in identities, config keys and export subpaths", async () => {
    const project = createInterscriptProject(
      '{ namespaces: { admin: { domains: { ui: { purpose: "The admin UI." } } } } }',
      {
        "admin/.namespace.json": '{ "qualified": true, "layers": ["*", "ui"] }',
        "storefront/.namespace.json": '{ "qualified": true }',
        "storefront/ui/index.ts": "",
        "storefront/ui/entry.ts": "",
      },
    );

    const { src } = await loadStructure(project.root);

    expect(src!.root.children).toMatchObject([
      { path: "src" },
      { path: "admin", qualified: true },
      { path: "storefront", qualified: true },
    ]);

    expect(first(src!.root.children)).not.toHaveProperty("qualified");

    expect(
      find(flattenStructure(src!.root), ({ path }) => path === "admin/ui"),
    ).toMatchObject({ purpose: "The admin UI." });

    expect(src!.entries).toMatchObject({
      "./admin/ui": "admin/ui/entry.ts",
      "./storefront/ui": "storefront/ui/entry.ts",
    });

    expect(src!.unreached).toEqual([]);

    expect(
      filter(src!.diagnostics, ({ code }) => {
        return (
          code === "shared-structure-path" ||
          code === "qualified-address-collision"
        );
      }),
    ).toEqual([]);
  });

  test("fail on a member addressed like a qualified directory, naming both", async () => {
    const project = createInterscriptProject("{}", {
      "storefront/.namespace.json": '{ "qualified": true }',
      "src/storefront/index.ts": "",
      "src/storefront/cart/index.ts": "",
    });

    const { src } = await loadStructure(project.root);

    expect(
      filter(src!.diagnostics, ({ code }) => {
        return (
          code === "shared-structure-path" ||
          code === "qualified-address-collision"
        );
      }),
    ).toMatchObject([
      {
        code: "qualified-address-collision",
        blocking: true,
        path: "src/storefront",
        files: ["src/storefront", "storefront"],
      },
    ]);
  });

  test("walk a directory re-entered below another environment's placement as its own node, failing on one nested with no placement between", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": `export default { preset: "library", environments: { web: { preset: "src", dirs: ["src/web"] } }, src: { dirs: ["src", "src/web/legacy", "src/inner"], roles: ${sourceRoles} } };\n`,
      "src/core/index.ts": "",
      "src/inner/feature/index.ts": "",
      "src/web/app.ts": "",
      "src/web/legacy/old/index.ts": "",
    });

    const { src } = await loadStructure(project.root);

    expect(src!.root.children).toMatchObject([
      {
        path: "src",
        children: [{ path: "src/core" }],
      },
      {
        path: "src/web/legacy",
        kind: "directory",
        children: [{ path: "src/web/legacy/old" }],
      },
      {
        path: "src/inner",
        children: [{ path: "src/inner/feature" }],
      },
    ]);

    expect(
      filter(src!.diagnostics, ({ code }) => {
        return code === "nested-namespace-directory";
      }),
    ).toMatchObject([
      {
        blocking: true,
        path: "src/inner",
        message: expect.stringMatching(/^src\/inner lies inside src,/),
      },
    ]);
  });

  describe("tests mirror", () => {
    async function describeTests(
      config: string,
      files: Record<string, string>,
    ) {
      const project = createTemporaryProject({
        ...files,
        "package.json": '{ "name": "project", "type": "module" }',
        "engrenage.config.ts": `export default { preset: "library", ${config}, tests: { mirror: true, roles: ${testsRoles} } };\n`,
      });

      const structure = await loadStructure(project.root);

      return {
        tests: structure.tests!,
        nodes: new Map(
          map(flattenStructure(structure.tests!.root), (node) => {
            return [node.path, node] as const;
          }),
        ),
      };
    }

    test("mirror each directory under its own name as root key", async () => {
      const { tests, nodes } = await describeTests(
        `src: { dirs: ["src", "admin", "storefront"], roles: ${sourceRoles}, structure: { layers: ["src", "*"], domains: { ui: { public: true } } } }`,
        {
          "src/core/index.ts": "",
          "admin/ui/index.ts": "",
          "storefront/cart/index.ts": "",
          "tests/src/core/a.test.ts": "",
          "tests/src/ui/b.test.ts": "",
          "tests/admin/ui/c.test.ts": "",
          "tests/storefront/cart/d.test.ts": "",
        },
      );

      expect(nodes.get("tests/admin/ui")).toMatchObject({
        kind: "mirror",
        mirror: { namespace: "src", path: "admin/ui" },
      });

      expect(nodes.get("tests/storefront")).toMatchObject({
        kind: "mirror",
        mirror: { namespace: "src", path: "storefront" },
      });

      expect(nodes.get("tests/src/core")).toMatchObject({
        kind: "mirror",
        mirror: { namespace: "src", path: "src/core" },
      });

      expect(
        map(tests.unclassified, ({ path, reason }) => [path, reason]),
      ).toEqual([["tests/src/ui", "missing counterpart"]]);
    });

    test("mirror a nested directory under its full name, the longest matching name winning", async () => {
      const { tests, nodes } = await describeTests(
        `environments: { web: { preset: "src", dirs: ["src/web"] } }, src: { dirs: ["src", "src/web/legacy"], roles: ${sourceRoles} }`,
        {
          "src/core/index.ts": "",
          "src/web/app.ts": "",
          "src/web/legacy/old/index.ts": "",
          "tests/src/core/a.test.ts": "",
          "tests/src/web/legacy/old/b.test.ts": "",
        },
      );

      expect(nodes.get("tests/src/web/legacy/old")).toMatchObject({
        kind: "mirror",
        mirror: { namespace: "src", path: "src/web/legacy/old" },
      });

      expect(tests.unclassified).toEqual([]);
    });

    test("fail on a directory named like another namespace, naming both", async () => {
      const { tests } = await describeTests(
        `src: { dirs: ["src", "scripts"], roles: ${sourceRoles} }, scripts: { dirs: ["maintenance"] }`,
        {
          "src/core/index.ts": "",
          "scripts/ui/index.ts": "",
          "maintenance/feature/index.ts": "",
          "tests/scripts/ui/a.test.ts": "",
        },
      );

      expect(
        filter(tests.diagnostics, ({ code }) => {
          return code === "shared-tests-root-key";
        }),
      ).toMatchObject([
        {
          blocking: true,
          message: expect.stringContaining(
            "names the scripts directory of the src namespace and the scripts namespace",
          ),
          files: ["scripts", "maintenance"],
        },
      ]);
    });
  });
});
