import { isNonEmptyArray } from "@auaust/toolkit/array";

export function formatNames(names: readonly string[]): string {
  return isNonEmptyArray(names) ? [...new Set(names)].join(", ") : "none";
}
