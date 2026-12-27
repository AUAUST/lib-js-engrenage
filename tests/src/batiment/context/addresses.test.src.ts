import { describe, expect, test } from "vitest";

import { filter } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { load, type ContextPort } from "#batiment/context";
import { createProjectConfig, type RawConfig } from "#project/config";
import { createResolverContext } from "#project/structure/adapters/createResolverContext.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import type { NamespaceStructure } from "#batiment/structure";

const privateExports = {
  src: {
    structure: {
      domains: {
        feature: {
          public: false,
          exports: { extra: "extra.ts" },
        },
      },
    },
  },
};

function createContext(
  raw: RawConfig,
  adapt: (port: ContextPort) => ContextPort = (port) => port,
) {
  const { root } = createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
    "src/feature/index.ts": "",
    "src/feature/extra.ts": "",
    "packages/a/.workspace.json": "{}",
    "packages/a/src/part/index.ts": "",
  });

  const config = createProjectConfig({
    root,
    raw: withSourceRuntime({
      ...raw,
      workspaces: {
        globs: {
          "packages/*": {
            name: "@project/{dir}",
            structure: { internals: false },
          },
        },
      },
    }),
    configFile: undefined,
  });

  return load(adapt(createResolverContext(config)), config.context.filesystem);
}

function withoutAddresses(port: ContextPort): ContextPort {
  return {
    ...port,
    async scope(dir) {
      const { namespaces } = await port.scope(dir);

      return { namespaces };
    },
  };
}

function listBlocking(structure: NamespaceStructure | undefined) {
  return filter(structure?.diagnostics, ({ blocking }) => blocking);
}

describe("public addresses of a scope's files", () => {
  test("a scope given no address resolver has no address and no finding on them", async () => {
    const { src } = await createContext(
      {
        ...privateExports,
        structure: { internals: true },
      },
      withoutAddresses,
    ).walk(".");

    expect(src?.entries).toEqual({});
    expect(listBlocking(src)).toEqual([]);
  });

  test("each scope exposes its domains by its own `structure.internals`", async () => {
    const context = createContext({
      structure: { internals: true },
    });

    const [
      root,
      workspace,
    ] = await awaitAll([context.walk("."), context.walk("packages/a")]);

    expect(root.src?.entries).toMatchObject({
      "./feature/internals": "src/feature/index.ts",
    });

    expect(workspace.src?.root.children).not.toEqual([]);
    expect(workspace.src?.entries).toEqual({});
  });

  test("a private domain's `exports` blocks, naming the config option setting it", async () => {
    const { src } = await createContext(privateExports).walk(".");

    expect(src?.entries).not.toHaveProperty(["./feature/extra"]);

    expect(listBlocking(src)).toMatchObject([
      {
        code: "private-domain-exports",
        blocking: true,
        files: [],
        config: {
          key: "src.options",
          path: ["src", "structure", "domains", "feature", "exports"],
        },
      },
    ]);
  });
});
