import { describe, expect, test } from "vitest";

import * as builtins from "@auaust/engrenage/builtins";
import {
  camel,
  isArray,
  isFunction,
  isObject,
  isPlainObject,
} from "@auaust/toolkit";
import { filter, flatMap, join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { callWith } from "@auaust/toolkit/function";
import {
  entries,
  fromEntries,
  getTag,
  keys,
  values,
} from "@auaust/toolkit/object";

interface Loader {
  path: string;
  load(): unknown;
}

function* findLoaders(value: unknown, path: string): Generator<Loader> {
  if (isArray(value)) {
    for (const [index, item] of value.entries()) {
      yield* findLoaders(item, `${path}[${index}]`);
    }

    return;
  }

  if (!isPlainObject(value)) {
    return;
  }

  for (const [key, item] of entries(value)) {
    if (key === "load" && isFunction(item)) {
      yield { path, load: () => callWith(item, value) };
    } else {
      yield* findLoaders(item, `${path}.${key}`);
    }
  }
}

describe("builtins", () => {
  test("exports each extension, sub-domains included, named after its domain path or its future library", () => {
    const renamed = filter(entries(builtins), ([exported, { name }]) => {
      return camel(name.replaceAll("/", " ")) !== exported;
    });

    expect(builtins).toHaveProperty("toolsShopifyTheme");

    expect(
      fromEntries(map(renamed, ([exported, { name }]) => [exported, name])),
    ).toEqual({
      projectStructure: "@auaust/batiment",
      toolsEslintDefaults: "@auaust/engrenage",
      toolsMetalbrain: "@auaust/metalbrain",
      toolsMetalbrainClaude: "@auaust/metalbrain/claude",
      toolsMetalbrainIntegration: "@auaust/metalbrain/package",
    });

    expect(
      flatMap(values(builtins), (extension) => {
        return [...findLoaders(extension, extension.name)];
      }),
    ).not.toEqual([]);
  });

  test.each(
    map(values(builtins), (extension) => {
      return [extension.name, extension] as const;
    }),
  )(
    "loads each lazy value of %s by its export name, never as a module namespace",
    async (name, extension) => {
      const loaders = [...findLoaders(extension, name)];

      const loaded = await awaitAll(map(loaders, ({ load }) => load()));

      const namespaces: string[] = [];

      for (const [index, { path }] of loaders.entries()) {
        const value = loaded[index];

        if (isObject(value) && getTag(value) === "[object Module]") {
          namespaces.push(`${path}: ${join(keys(value), ", ")}`);
        }
      }

      expect(namespaces).toEqual([]);
    },
  );
});
