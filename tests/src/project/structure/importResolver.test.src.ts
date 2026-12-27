import { describe, expect, test } from "vitest";

import { join } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createImportResolver } from "#project/structure/utils/createImportResolver.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import type { Alias } from "#batiment/structure";

function aliasesOf(...aliases: Alias[]): readonly Alias[] {
  return aliases;
}

const modules: ReadonlySet<string> = new Set([
  "src/project/feature/x/index.ts",
  "src/project/feature/Card.tsx",
  "src/project/feature/format.ts",
]);

const moduleFiles = {
  extensions: [".ts", ".tsx"],
  isFile: (file: string) => modules.has(file),
};

const resolveImport = createImportResolver({
  ...moduleFiles,
  root: "/project",
  scopes: {
    ".": {
      aliases: aliasesOf({
        key: "#project/*",
        target: "./src/project/*.ts",
        source: "src entry src/project",
      }),
      packageName: "library",
    },
  },
});

const from = "src/project/feature/utils/own.ts";

describe("createImportResolver", () => {
  test("classifies alias, relative, self and package specifiers", () => {
    expect(resolveImport("#project/feature/index", from)).toMatchObject({
      kind: "alias",
      path: "src/project/feature/index.ts",
    });

    expect(resolveImport("../y", from)).toEqual({
      kind: "relative",
      path: "src/project/feature/y",
    });

    expect(resolveImport("library/eslint", from)).toEqual({
      kind: "self",
      subpath: "./eslint",
    });

    expect(resolveImport("node:fs", from)).toEqual({
      kind: "package",
      name: "node:fs",
    });
  });

  test("resolves an exact key before any pattern, then the pattern with the longest prefix", () => {
    const resolve = createImportResolver({
      ...moduleFiles,
      root: "/project",
      scopes: {
        ".": {
          aliases: aliasesOf(
            {
              key: "#project/*",
              target: "./src/project/*",
              source: "src entry src/project",
            },
            {
              key: "#project/feature/*",
              target: "./src/project/feature/*",
              source: "src entry src/project/feature",
            },
            {
              key: "#project/feature/x",
              target: "./src/project/feature/x/index.ts",
              source: "src entry src/project/feature/x",
            },
          ),
          packageName: "library",
        },
      },
    });

    expect(resolve("#project/feature/x", from)).toMatchObject({
      kind: "alias",
      alias: { key: "#project/feature/x" },
      path: "src/project/feature/x/index.ts",
    });

    expect(resolve("#project/feature/format.ts", from)).toMatchObject({
      kind: "alias",
      alias: { key: "#project/feature/*" },
      path: "src/project/feature/format.ts",
    });
  });

  test("resolves a path to the module file it names, whatever its extension", () => {
    expect(resolveImport("#project/feature/Card", from)).toMatchObject({
      kind: "alias",
      path: "src/project/feature/Card.tsx",
    });

    expect(resolveImport("../Card", from)).toEqual({
      kind: "relative",
      path: "src/project/feature/Card.tsx",
    });

    expect(resolveImport("../format.js", from)).toEqual({
      kind: "relative",
      path: "src/project/feature/format.ts",
    });

    expect(resolveImport("../x", from)).toEqual({
      kind: "relative",
      path: "src/project/feature/x/index.ts",
    });
  });

  test("resolves each specifier from its importer's scope, another scope's package name against its exports", () => {
    const ui = aliasesOf({
      key: "#ui",
      target: "./src/ui/index.ts",
      source: "src entry src/ui",
    });

    const resolveScoped = createImportResolver({
      ...moduleFiles,
      root: "/project",
      scopes: {
        ".": {
          aliases: ui,
          packageName: "@x/root",
        },
        "theme": {
          aliases: ui,
          packageName: "@x/theme",
          exports: {
            "./*": true,
            "./private/*": false,
            "./private/open": true,
          },
        },
      },
    });

    expect(resolveScoped("#ui", "theme/src/a.ts")).toMatchObject({
      kind: "alias",
      path: "theme/src/ui/index.ts",
    });

    expect(resolveScoped("#ui", "/project/src/a.ts")).toMatchObject({
      kind: "alias",
      path: "src/ui/index.ts",
    });

    expect(resolveScoped("@x/theme/b", "theme/src/a.ts")).toEqual({
      kind: "self",
      subpath: "./b",
    });

    expect(resolveScoped("@x/theme/b", "src/a.ts")).toEqual({
      kind: "scope",
      scope: "theme",
      subpath: "./b",
      exported: true,
    });

    expect(resolveScoped("@x/theme/private/b", "src/a.ts")).toMatchObject({
      exported: false,
    });

    expect(resolveScoped("@x/theme/private/open", "src/a.ts")).toMatchObject({
      exported: true,
    });

    expect(resolveScoped("@x/theme", "src/a.ts")).toMatchObject({
      exported: false,
    });
  });

  test("resolves the aliases a workspace's package.json imports declares by hand", async () => {
    const project = createTemporaryProject({
      "engrenage.config.ts": join(
        [
          "export default {",
          '  environments: { src: { execution: { globals: "node", syntax: 24 } } },',
          '  workspaces: { globs: { "extensions/*": { name: "@project/{dir}" } } },',
          "};",
          "",
        ],
        "\n",
      ),
      "package.json": '{ "name": "@project/root", "type": "module" }',
      "tsconfig.json": "{}",
      "src/index.ts": "",
      "extensions/home/.workspace.json": "{}",
      "extensions/home/package.json": JSON.stringify({
        name: "@project/home",
        type: "module",
        imports: {
          "#self/*": {
            types: ["./src/*.ts", "./src/*.tsx"],
            default: "./src/*",
          },
          "#node/*": {
            node: null,
            default: "./src/node/*.ts",
          },
          "#none": null,
        },
      }),
      "extensions/home/src/index.ts": "",
      "extensions/home/src/components/Badge.tsx": "",
    });

    const config = await loadConfig(project.root);

    const resolveScoped = await config.resolve("importResolver");

    expect(
      resolveScoped("#self/components/Card", "extensions/home/src/index.ts"),
    ).toMatchObject({
      kind: "alias",
      path: "extensions/home/src/components/Card.ts",
    });

    for (const specifier of [
      "#self/components/Badge",
      "#self/components/Badge.tsx",
    ]) {
      expect(
        resolveScoped(specifier, "extensions/home/src/index.ts"),
      ).toMatchObject({
        kind: "alias",
        path: "extensions/home/src/components/Badge.tsx",
      });
    }

    expect(
      resolveScoped("#node/fs", "extensions/home/src/index.ts"),
    ).toMatchObject({
      kind: "alias",
      path: "extensions/home/src/node/fs.ts",
    });

    expect(
      resolveScoped("#none", "extensions/home/src/index.ts"),
    ).toBeUndefined();

    expect(resolveScoped("#self/a", "src/index.ts")).toBeUndefined();
  });
});
