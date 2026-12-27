import { describe, expect, test } from "vitest";

import { filter, map } from "@auaust/toolkit/array";

import {
  collectStructureNodes,
  flattenStructure,
  listDeclaredOptionPaths,
} from "#batiment/structure";
import { createPresetConfig } from "#tests/helpers/createPresetConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { resolveBuiltinRoleContract } from "#tests/helpers/resolveBuiltinRoleContract.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";

const files = {
  "package.json": '{ "name": "project", "type": "module" }',
  "src/entry.ts": "",
  "src/feature/index.ts": "",
  "src/group/one/index.ts": "",
};

async function resolveSource({
  preset = {},
  input = {},
  extra = {},
}: {
  preset?: Readonly<Record<string, unknown>>;
  input?: Readonly<Record<string, unknown>>;
  extra?: Readonly<Record<string, string>>;
}) {
  const config = createPresetConfig({
    root: createTemporaryProject({ ...files, ...extra }).root,
    preset,
    input: withSourceRuntime(input),
  });

  const { src } = await config.resolve("structure");

  if (src === undefined) {
    throw new Error("The fixture resolves no src structure");
  }

  return {
    blocking: filter(src.diagnostics, ({ blocking }) => blocking === true),
    nodes: new Map(
      map(collectStructureNodes(src.root), (node) => {
        return [node.path, node] as const;
      }),
    ),
  };
}

const domainMetafile = {
  "src/feature/.domain.json": '{ "purpose": "From the metafile." }',
};

const namespaceMetafile = {
  "src/group/one/.namespace.json": '{ "purpose": "From the metafile." }',
};

describe("structure origins", () => {
  test("a metafile field overrides the preset's silently", async () => {
    const { blocking, nodes } = await resolveSource({
      preset: {
        "src.structure": {
          domains: {
            feature: { purpose: "From the preset." },
          },
        },
      },
      extra: domainMetafile,
    });

    expect(blocking).toEqual([]);
    expect(nodes.get("src/feature")?.purpose).toBe("From the metafile.");
  });

  test("a metafile kind overrides the preset's silently, and conflicts with the input's", async () => {
    const structure = {
      namespaces: {
        feature: {},
      },
    };

    const preset = await resolveSource({
      preset: { "src.structure": structure },
      extra: domainMetafile,
    });

    expect(preset.blocking).toEqual([]);

    expect(preset.nodes.get("src/feature")).toMatchObject({
      kind: "domain",
      source: "metadata",
    });

    const input = await resolveSource({
      input: {
        src: { structure },
      },
      extra: domainMetafile,
    });

    expect(input.blocking).toMatchObject([
      {
        code: "config-metafile-kind",
        severity: "error",
        blocking: true,
        config: {
          origin: { kind: "statement" },
        },
      },
    ]);
  });

  test("a metafile namespace under preset domain children passes silently, and conflicts with input ones", async () => {
    const structure = {
      namespaces: {
        group: { children: "domains" },
      },
    };

    const preset = await resolveSource({
      preset: { "src.structure": structure },
      extra: namespaceMetafile,
    });

    expect(preset.blocking).toEqual([]);
    expect(preset.nodes.get("src/group/one")?.kind).toBe("namespace");

    const input = await resolveSource({
      input: {
        src: { structure },
      },
      extra: namespaceMetafile,
    });

    expect(input.blocking).toMatchObject([
      {
        code: "children-domains-namespace",
        severity: "error",
        blocking: true,
        config: {
          origin: { kind: "statement" },
        },
      },
    ]);
  });

  test("a higher config layer's node kind overrides a lower layer's", async () => {
    const domain = await resolveSource({
      preset: {
        "src.structure.namespaces": {
          feature: {
            domains: {
              inner: {},
            },
          },
        },
      },
      input: {
        src: {
          structure: {
            domains: {
              feature: {},
            },
          },
        },
      },
    });

    expect(domain.blocking).toEqual([]);
    expect(domain.nodes.get("src/feature")?.kind).toBe("domain");
    expect(domain.nodes.has("src/feature/inner")).toBe(false);

    const namespace = await resolveSource({
      preset: {
        "src.structure.domains": {
          feature: {},
        },
      },
      input: {
        src: {
          structure: {
            namespaces: {
              feature: {},
            },
          },
        },
      },
    });

    expect(namespace.blocking).toEqual([]);
    expect(namespace.nodes.get("src/feature")?.kind).toBe("namespace");
  });

  test("an invalid metafile is reported and ignored", async () => {
    const without = await resolveSource({});

    const { blocking, nodes } = await resolveSource({
      extra: { "src/group/.namespace.json": '{ "layers": 1 }' },
    });

    expect(blocking).toMatchObject([
      {
        code: "invalid-metafile",
        severity: "error",
        files: ["src/group/.namespace.json"],
      },
    ]);

    expect(nodes.get("src/group")).toEqual(without.nodes.get("src/group"));
  });

  test("every declared node and field has an option path to read its origin from", async () => {
    const declared = flattenStructure({
      namespaceName: "src",
      root: ["src", "structure"],
      structure: {
        purpose: undefined,
        debt: undefined,
        layers: undefined,
        relation: undefined,
        children: "domains",
        roles: {
          enable: [],
        },
        contributed: {},
        namespaces: {},
        domains: {
          feature: {
            purpose: "Feature.",
            debt: undefined,
            collects: undefined,
            publicRoles: undefined,
            public: undefined,
            contributed: { reexport: ["flat"] },
            namespaces: {},
            domains: {},
          },
        },
      },
      contract: await resolveBuiltinRoleContract(),
      published: false,
      origins: new Map(),
    });

    expect(
      listDeclaredOptionPaths({
        declared,
        optionPaths: declared.optionPaths,
      }),
    ).toEqual(
      expect.arrayContaining([
        ["src", "structure"],
        ["src", "structure", "children"],
        ["src", "structure", "domains", "feature"],
        ["src", "structure", "domains", "feature", "purpose"],
        ["src", "structure", "domains", "feature", "reexport"],
      ]),
    );
  });
});
