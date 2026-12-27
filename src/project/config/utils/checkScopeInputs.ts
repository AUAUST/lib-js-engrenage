import {
  filter,
  includes,
  isNonEmptyArray,
  join,
  map,
} from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import type { InputScope } from "#project/config/types";

/**
 * Checks that every key of `values` but `fields` is a config input a workspace
 * may set: known, and not project-only.
 *
 * @throws Listing each unknown and project-only key, naming `source`.
 */
export function checkScopeInputs(
  scopes: ReadonlyMap<string, InputScope>,
  values: Readonly<Record<string, unknown>>,
  source: string,
  fields: readonly string[] = [],
): void {
  const listed = filter(keys(values), (key) => !includes(fields, key));

  const findings = [
    ...map(
      filter(listed, (key) => {
        return !scopes.has(key);
      }),
      (key) => {
        return `Unknown key "${key}"`;
      },
    ),
    ...map(
      filter(listed, (key) => {
        return scopes.get(key)?.scope === "project";
      }),
      (key) => {
        return `Config key "${key}" is project-only: set it in the root config`;
      },
    ),
  ];

  if (isNonEmptyArray(findings)) {
    throw new Error(`Invalid ${source}:\n${join(findings, "\n")}`);
  }
}
