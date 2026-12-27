import {
  isArray,
  isBoolean,
  isNonEmptyArray,
  isPlainObject,
  isString,
} from "@auaust/toolkit";
import { deduplicate, join, map } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { identifierPattern } from "#tools/typescript/constants";
import type { JsonObject, JsonValue } from "#foundation/json";

function renderKey(key: string): string {
  return identifierPattern.test(key) ? key : JSON.stringify(key);
}

function renderArray(
  items: readonly JsonValue[],
  exact: boolean,
  indent: string,
): string {
  const types = map(items, (item) => {
    return inferType(item, exact, indent);
  });

  if (exact) {
    return `readonly [${join(types, ", ")}]`;
  }

  if (!isNonEmptyArray(types)) {
    return "unknown[]";
  }

  const union = deduplicate(types);

  return union.length === 1
    ? `${join(union, "")}[]`
    : `(${join(union, " | ")})[]`;
}

function renderObject(
  object: JsonObject,
  exact: boolean,
  indent: string,
): string {
  const nested = `${indent}  `;

  const modifier = exact ? "readonly " : "";

  const properties: string[] = [];

  for (const [key, value] of entries(object)) {
    if (value !== undefined) {
      properties.push(
        `${nested}${modifier}${renderKey(key)}: ${inferType(value, exact, nested)};`,
      );
    }
  }

  return isNonEmptyArray(properties)
    ? `{\n${join(properties, "\n")}\n${indent}}`
    : "{}";
}

/**
 * Renders a JSON value's TypeScript type: widened to `string`, `number`, `boolean`
 * and arrays of their union, or, when `exact`, readonly literals and tuples;
 * `indent` prefixes nested object lines.
 */
export function inferType(
  value: JsonValue,
  exact: boolean,
  indent = "",
): string {
  if (isArray(value)) {
    return renderArray(value, exact, indent);
  }

  if (isPlainObject(value)) {
    return renderObject(value, exact, indent);
  }

  if (exact || value === null) {
    return JSON.stringify(value);
  }

  if (isString(value)) {
    return "string";
  }

  return isBoolean(value) ? "boolean" : "number";
}
