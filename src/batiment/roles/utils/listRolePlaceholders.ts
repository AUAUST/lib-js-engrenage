import { isString, toArray } from "@auaust/toolkit";
import { filter, flatMap, map } from "@auaust/toolkit/array";

import { rolePlaceholderPattern } from "#batiment/roles/constants";
import type { Glob, Globs } from "#types";

export function listRolePlaceholders(globs: Glob | Globs): string[] {
  return flatMap(toArray(globs), (glob) => {
    const matches = glob.matchAll(new RegExp(rolePlaceholderPattern, "g"));

    return filter(
      map([...matches], (match) => match[1]),
      isString,
    );
  });
}
