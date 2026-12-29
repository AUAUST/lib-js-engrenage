import { sortPackageJson } from "sort-package-json";

import { isPlainObject } from "@auaust/toolkit";
import { findIndex, includes, indexOf } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { readJsonValue, type JsonValue } from "#foundation/json";
import type { File } from "#types";

/**
 * Where `script` goes among the existing `properties` of `scripts`, in the order
 * `sort-package-json` gives the manifest, which `package-json/sort-collections`
 * lints.
 */
export function findScriptIndex(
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
