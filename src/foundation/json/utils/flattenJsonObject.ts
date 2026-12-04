import type { JSONPath } from "jsonc-parser";

import { isPlainObject } from "@auaust/toolkit";
import { flatMap } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import type { JsonEdit, JsonObject } from "#foundation/json/types";

export function flattenJsonObject(
  object: JsonObject,
  parent: JSONPath = [],
): JsonEdit[] {
  return flatMap(entries(object), ([key, value]) => {
    const path = [...parent, key];

    if (isPlainObject(value)) {
      return flattenJsonObject(value, path);
    }

    return [{ path, value }];
  });
}
