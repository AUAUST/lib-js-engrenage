import { sortPackageJson } from "sort-package-json";

import { isPlainObject } from "@auaust/toolkit";
import {
  findIndex,
  findLastIndex,
  includes,
  indexOf,
} from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import {
  readJsonValue,
  writeJsonValue,
  type JsonIndentation,
  type JsonValue,
} from "#foundation/json";
import { packageJsonPropertyOrder } from "#project/package/constants";
import type { PackageFieldLocation } from "#project/package/types";
import type { File } from "#types";

function rankOf(property: string): number {
  return findIndex(packageJsonPropertyOrder, (known) => known === property);
}

function propertyInsertionIndex(
  property: string,
  properties: string[],
): number {
  const rank = rankOf(property);

  if (rank === -1) {
    return properties.length;
  }

  const preceding = findLastIndex(properties, (existing) => {
    const existingRank = rankOf(existing);

    return existingRank !== -1 && existingRank < rank;
  });

  return preceding + 1;
}

function collectionInsertionIndex(key: string, properties: string[]): number {
  const following = findIndex(properties, (existing) => existing > key);

  return following === -1 ? properties.length : following;
}

/**
 * Where `script` goes among the existing `properties` of `scripts`: before the
 * first one following it in the order `sort-package-json` gives the manifest
 * with it added, the order `package-json/sort-collections` lints scripts by.
 */
function scriptInsertionIndex(
  content: string,
  path: File,
  script: string,
  value: JsonValue,
  properties: string[],
): number {
  const manifest = readJsonValue(content, path, []);

  const scripts = readJsonValue(content, path, ["scripts"]);

  if (!isPlainObject(manifest) || !isPlainObject(scripts)) {
    throw new Error(`${path} scripts is no object`);
  }

  const sorted = sortPackageJson({
    ...manifest,
    scripts: { ...scripts, [script]: value },
  });

  if (!isPlainObject(sorted.scripts)) {
    throw new Error(`${path} scripts is no object once sorted`);
  }

  const order = keys(sorted.scripts);

  const following = order.slice(indexOf(order, script) + 1);

  const index = findIndex(properties, (existing) => {
    return includes(following, existing);
  });

  return index === -1 ? properties.length : index;
}

function nest(keys: readonly string[], value: JsonValue): JsonValue {
  return keys.reduceRight<JsonValue>((nested, key) => {
    return { [key]: nested };
  }, value);
}

function findWrittenDepth(
  content: string,
  path: File,
  location: PackageFieldLocation,
): number {
  for (let depth = 1; depth < location.length; depth++) {
    if (readJsonValue(content, path, location.slice(0, depth)) == null) {
      return depth;
    }
  }

  return location.length;
}

/**
 * Writes `value` at `location`, creating the objects it lies in: a
 * top-level property in `package.json`'s conventional order, a script in
 * the order `package-json/sort-collections` lints, any other nested key in
 * alphabetical order.
 */
export function writePackageJsonValue(
  content: string,
  path: File,
  location: PackageFieldLocation,
  value: JsonValue,
  indentation: JsonIndentation,
): string {
  const depth = findWrittenDepth(content, path, location);

  const written = location.slice(0, depth);

  const key = location[depth - 1] ?? location[0];

  return writeJsonValue(
    content,
    path,
    written,
    nest(location.slice(depth), value),
    indentation,
    {
      getInsertionIndex(properties) {
        if (depth === 1) {
          return propertyInsertionIndex(key, properties);
        }

        return depth === 2 && location.length === 2 && location[0] === "scripts"
          ? scriptInsertionIndex(content, path, key, value, properties)
          : collectionInsertionIndex(key, properties);
      },
    },
  );
}
