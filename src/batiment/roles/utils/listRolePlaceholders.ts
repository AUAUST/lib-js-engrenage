import { isString } from "@auaust/toolkit";
import { toArray } from "@auaust/toolkit/array";

import { rolePlaceholderPattern } from "#batiment/roles/constants.ts";
import type { Glob, Globs } from "#types";

export function listRolePlaceholders(globs: Glob | Globs): string[] {
  return toArray(globs).flatMap((glob) => {
    const matches = glob.matchAll(new RegExp(rolePlaceholderPattern, "g"));

    return [...matches].map((match) => match[1]).filter(isString);
  });
}
