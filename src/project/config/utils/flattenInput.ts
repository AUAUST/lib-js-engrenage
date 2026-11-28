import { isPlainObject } from "@auaust/toolkit";
import { entries, record } from "@auaust/toolkit/object";

// @debt an object any of whose keys holds a dot is laid out whole, as dotted paths cannot name such a key, so a higher layer setting any of its keys replaces all of it instead of merging into it
/**
 * `value` laid out as an input layer's values, by the dotted path of each leaf
 * under `path`, so a lower layer still fills every path a higher one leaves
 * unset. An object any of whose keys holds a dot is a leaf.
 */
export function flattenInput(
  path: string,
  value: unknown,
): Readonly<Record<string, unknown>> {
  const children = isPlainObject(value) ? entries(value) : [];

  if (children.length === 0 || children.some(([key]) => key.includes("."))) {
    return { [path]: value };
  }

  return record(
    children.flatMap(([key, nested]) => {
      return entries(flattenInput(`${path}.${key}`, nested));
    }),
  );
}
