import { join, map } from "@auaust/toolkit/array";

import type { StrayFile } from "#batiment/structure/types";

/**
 * Why `stray` has no role in its namespace, when its nearest cause is known.
 */
export function describeStray(stray: StrayFile): string | undefined {
  switch (stray.code) {
    case "unselected-language": {
      const { environment, language, selected } = stray;

      const selection = selected.length === 0
        ? "no language"
        : `only ${join(selected, ", ")}`;

      return `its language is ${language}, and its environment ${environment} selects ${selection}`;
    }

    case "mislocated-file": {
      const roles = map(stray.roles, ({ namespace, role }) => {
        return `the role ${role} of ${namespace}`;
      });

      return `its name matches ${join(roles, ", ")}`;
    }

    case "unclassified-file":
  }
}
