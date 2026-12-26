import { describe, expect, test } from "vitest";

import * as builtins from "@auaust/engrenage/builtins";
import {
  camel,
  isArray,
  isFunction,
  isObject,
  isPlainObject,
} from "@auaust/toolkit";
import { entries, values } from "@auaust/toolkit/object";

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
      yield { path, load: () => item.call(value) };
    } else {
      yield* findLoaders(item, `${path}.${key}`);
    }
  }
}

describe("builtins", () => {
  test("exports each extension, sub-domains included, named after its domain path or its future library", () => {
    const renamed = entries(builtins).filter(([exported, { name }]) => {
      return camel(name.replaceAll("/", " ")) !== exported;
    });

    expect(builtins).toHaveProperty("toolsShopifyTheme");

    expect(
      Object.fromEntries(
        renamed.map(([exported, { name }]) => [exported, name]),
      ),
    ).toEqual({
      projectStructure: "@auaust/batiment",
      toolsEslintDefaults: "@auaust/engrenage",
      toolsMetalbrain: "@auaust/metalbrain",
      toolsMetalbrainClaude: "@auaust/metalbrain/claude",
      toolsMetalbrainIntegration: "@auaust/metalbrain/package",
      toolsMetalbrainPlanning: "@auaust/metalbrain/planning",
    });

    expect(
      values(builtins).flatMap((extension) => {
        return [...findLoaders(extension, extension.name)];
      }),
    ).not.toEqual([]);
  });

  test.each(values(builtins).map((extension) => [extension.name, extension]))(
    "loads each lazy value of %s by its export name, never as a module namespace",
    async (name, extension) => {
      const loaders = [...findLoaders(extension, name)];

      const loaded = await Promise.all(loaders.map(({ load }) => load()));

      const namespaces: string[] = [];

      for (const [index, { path }] of loaders.entries()) {
        const value = loaded[index];

        if (
          isObject(value) &&
          Object.prototype.toString.call(value) === "[object Module]"
        ) {
          namespaces.push(`${path}: ${Object.keys(value).join(", ")}`);
        }
      }

      expect(namespaces).toEqual([]);
    },
  );
});
