import { describe, expect, test } from "vitest";
import type { GenericSchema } from "valibot";

import { isPlainObject } from "@auaust/toolkit";
import { entries, getOwn, keys, mapValues } from "@auaust/toolkit/object";

import { defaultEffectLevels } from "#batiment/effects/constants";
import { loadLazy } from "#foundation/modules";
import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { listInputScopes } from "#project/config/utils/listInputScopes.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import type { LayerMerge } from "#foundation/options";
import type { RawConfig } from "#project/config/types";

interface SchemaNode {
  readonly type: string;
  readonly wrapped?: SchemaNode;
  readonly options?: readonly unknown[];
  readonly entries?: Readonly<Record<string, SchemaNode>>;
  readonly value?: SchemaNode;
  getter?(input: unknown): SchemaNode;
}

const objectTypes = new Set(["strict_object", "loose_object", "object"]);

function isNode(value: unknown): value is SchemaNode {
  return isPlainObject(value) && "type" in value;
}

function findObject(
  schema: SchemaNode | GenericSchema,
): SchemaNode | undefined {
  const node: SchemaNode = schema;

  if (objectTypes.has(node.type) || node.type === "record") {
    return node;
  }

  for (const inner of [
    node.getter?.(undefined),
    node.wrapped,
    ...(node.options ?? []),
  ]) {
    const found = isNode(inner) ? findObject(inner) : undefined;

    if (found !== undefined) {
      return found;
    }
  }
}

function listUnmerged(
  merge: LayerMerge,
  schema: SchemaNode | GenericSchema,
  path: string,
  visited: ReadonlySet<SchemaNode> = new Set(),
): string[] {
  if (merge.kind === "reference") {
    return listUnmerged(merge.target(), schema, path, visited);
  }

  const node = findObject(schema);

  if (node === undefined || visited.has(node)) {
    return [];
  }

  if (merge.kind !== "object" && merge.kind !== "record") {
    return merge.kind === "replace" ? [path] : [];
  }

  const next = new Set([...visited, node]);

  if (merge.kind === "record") {
    return listUnmerged(merge.value, node.value ?? node, `${path}.*`, next);
  }

  return entries(merge.entries).flatMap(([key, member]) => {
    return listUnmerged(
      member,
      getOwn(node.entries ?? {}, key) ?? node,
      `${path}.${key}`,
      next,
    );
  });
}

const inherited = {
  runtime: {
    node: 22,
  },
  aliases: {
    generated: false,
    define: { "a.b": "./a.b" },
  },
  structure: {
    effects: {
      levels: [...defaultEffectLevels, "extra"],
      modules: { "node:fs": "effectful" },
      globals: { "a.b": "observing" },
      fallback: { project: "effectful" },
    },
    internals: false,
  },
  typescript: {
    tsconfig: {
      path: "tsconfig.base.json",
      extends: {
        append: ["./shared.json"],
      },
      compilerOptions: {
        paths: { "a.b": ["./a"] },
      },
      unmanaged: ["other"],
    },
    verbatimModuleSyntax: false,
  },
};

function createConfig(raw: RawConfig = {}, metafile: RawConfig = {}) {
  const project = createTemporaryProject({
    "package.json": '{ "name": "root", "type": "module" }',
    "theme/package.json": '{ "name": "theme", "type": "module" }',
    "theme/.workspace.json": JSON.stringify(metafile),
  });

  return createProjectConfig({
    root: project.root,
    raw,
    configFile: undefined,
  });
}

describe("layered options", () => {
  test("merge per key wherever they take an object", async () => {
    const { registry } = createConfig().context;

    const unmerged = await Promise.all(
      registry.list("keys").map(async ({ declaration: key }) => {
        const { input } = key;

        const { declaration } = await loadLazy(key);

        return input === undefined || declaration === undefined
          ? []
          : listUnmerged(
              declaration.merge ?? { kind: "replace" },
              declaration.schema,
              input,
            );
      }),
    );

    expect(unmerged.flat()).toEqual([]);
  });

  test.each([
    {
      stating: "nothing",
      metafile: {},
    },
    {
      stating: "each input empty",
      metafile: mapValues(inherited, () => {
        return {};
      }),
    },
  ])(
    "reach a workspace stating $stating as the root config sets them",
    async ({ metafile }) => {
      const config = createConfig(
        {
          ...inherited,
          workspaces: {
            globs: {
              theme: { name: "theme" },
            },
          },
        },
        metafile,
      );

      const child = await config.context.scope("theme");

      const scopes = [...listInputScopes(config.context.registry)].filter(
        ([, { scope }]) => scope === "inherited",
      );

      expect(keys(inherited)).toEqual(
        expect.arrayContaining(scopes.map(([input]) => input)),
      );

      for (const [input, { key }] of scopes) {
        expect(await child.input(key)).toEqual(getOwn(inherited, input));
      }
    },
  );
});
