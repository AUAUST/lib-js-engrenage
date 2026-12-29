import { isArray, isNonEmptyArray } from "@auaust/toolkit";
import { filter, flatMap, map } from "@auaust/toolkit/array";
import {
  entries,
  getOwn,
  hasOwn,
  record,
  values,
} from "@auaust/toolkit/object";

import type { ConfigSections } from "#project/config";
import type { ConfigObject, LintLibrary, Rules } from "#tools/eslint/types";

// @debt `deriveInfoRules` reads a rule's `info` severity from the last config setting it, so a role's entry on an `info` rule settles that severity for the whole project
/**
 * Narrows each of `configs` to the files of each role `rulesByRole` names, with
 * the entries it states for the rules the config sets.
 */
export function createRoleConfigs(
  configs: readonly ConfigObject[],
  rulesByRole: LintLibrary["rulesByRole"],
  structure: ConfigSections["structure"],
): ConfigObject[] {
  return flatMap(entries(rulesByRole), ([role, stated]) => {
    const placements = filter(
      map(values(structure), (environment) => {
        return getOwn(environment?.roles ?? {}, role);
      }),
      (placement) => placement !== undefined,
    );

    return flatMap(configs, (config) => {
      const own = filter(entries<Rules>(stated), ([rule]) => {
        return hasOwn(config.rules ?? {}, rule);
      });

      if (!isNonEmptyArray(own)) {
        return [];
      }

      return map(placements, ({ files, ignores }) => {
        return {
          ...config,
          name: `${config.name}/roles/${role}`,
          files: flatMap(config.files ?? [], (pattern) => {
            const patterns = isArray(pattern) ? pattern : [pattern];

            return map(files, (file) => {
              return [...patterns, file];
            });
          }),
          ignores: [...(config.ignores ?? []), ...ignores],
          rules: record(own),
        };
      });
    });
  });
}
