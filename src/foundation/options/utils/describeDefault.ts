import { isArray, isBoolean, isNumber, isPlainObject } from "@auaust/toolkit";
import { entries } from "@auaust/toolkit/object";

import { listDefaults } from "#foundation/options/utils/listDefaults.ts";
import type { Default } from "#foundation/options/ports/Default.ts";

function describeValue(value: unknown): string {
  if (value == null) {
    return "none";
  }

  if (isArray(value)) {
    return value.length === 0 ? "none" : listDefaults(value.map(String));
  }

  if (isPlainObject(value)) {
    return entries(value).length === 0
      ? "none"
      : `\`${JSON.stringify(value)}\``;
  }

  if (isBoolean(value) || isNumber(value)) {
    return String(value);
  }

  return `\`${String(value)}\``;
}

/**
 * The text of a default's `@default` line: its explanation, otherwise its value
 * in code spans, `none` when empty.
 */
export function describeDefault(fallback: Default<unknown, never>): string {
  return "explain" in fallback
    ? fallback.explain
    : describeValue(fallback.value);
}
