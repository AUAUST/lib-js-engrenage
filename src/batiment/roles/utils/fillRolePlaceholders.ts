import { pascal, toArray } from "@auaust/toolkit";
import { last, map } from "@auaust/toolkit/array";
import { getOwn } from "@auaust/toolkit/object";
import { uncapitalize } from "@auaust/toolkit/string";

import { rolePlaceholderPattern } from "#batiment/roles/constants";
import type { RoleLocation } from "#batiment/roles/types";
import type { Glob, Globs } from "#types";

export function fillRolePlaceholders(
  globs: Glob | Globs,
  location: RoleLocation,
  module?: string,
): Globs {
  const values = {
    domain: last(location.lineage)?.name,
    name: module,
  };

  return map(toArray(globs), (glob) => {
    return glob.replaceAll(
      new RegExp(rolePlaceholderPattern, "g"),
      (placeholder, name: string) => {
        const value = getOwn(values, uncapitalize(name));

        if (value === undefined) {
          throw new Error(
            `The role glob ${glob} has no value for ${placeholder} here`,
          );
        }

        return name === uncapitalize(name) ? value : pascal(value);
      },
    );
  });
}
