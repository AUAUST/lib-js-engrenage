import {
  applyEdits,
  modify,
  type JSONPath,
  type ModificationOptions,
} from "jsonc-parser";

import { isNumber } from "@auaust/toolkit";
import { join, last } from "@auaust/toolkit/array";

import { removeArrayItem } from "#foundation/json/utils/removeArrayItem.ts";
import type { JsonIndentation, JsonValue } from "#foundation/json/types";
import type { File } from "#types";

export function writeJsonValue(
  content: string,
  path: File,
  location: JSONPath,
  value: JsonValue | undefined,
  indentation: JsonIndentation,
  options: Omit<ModificationOptions, "formattingOptions"> = {},
): string {
  try {
    const index = last(location);

    if (value === undefined && isNumber(index)) {
      const removed = removeArrayItem(content, location.slice(0, -1), index);

      if (removed !== undefined) {
        return removed;
      }
    }

    const edits = modify(content, location, value, {
      isArrayInsertion: false,
      ...options,
      formattingOptions: indentation,
    });

    return applyEdits(content, edits);
  } catch (error) {
    throw new Error(`Cannot set "${join(location, " > ")}" in ${path}`, {
      cause: error,
    });
  }
}
