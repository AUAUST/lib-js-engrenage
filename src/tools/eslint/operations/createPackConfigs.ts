import { isNonEmptyArray } from "@auaust/toolkit";
import { filter, flatMap } from "@auaust/toolkit/array";
import { entries, getOwn, hasOwn, record } from "@auaust/toolkit/object";

import { resolveScope } from "#tools/eslint/operations/resolveScope.ts";
import type {
  ConfigObject,
  RuleFiles,
  Rules,
  ScopeReferences,
  ScopeSources,
} from "#tools/eslint/types";

export function createPackConfigs({
  name,
  rules,
  files,
  ruleFiles,
  scopes,
  languageOptions,
}: {
  name: string;
  rules: Rules;
  /**
   * The files of the rules `ruleFiles` states none for.
   */
  files: ScopeReferences;
  ruleFiles: Readonly<Record<string, RuleFiles>>;
  scopes: ScopeSources;
  languageOptions?: ConfigObject["languageOptions"];
}): ConfigObject[] {
  const shared = filter(entries<Rules>(rules), ([rule]) => {
    return !hasOwn(ruleFiles, rule);
  });

  const base = languageOptions === undefined ? {} : { languageOptions };

  return [
    ...(isNonEmptyArray(shared)
      ? [
          {
            ...base,
            name,
            files: resolveScope(scopes, files),
            rules: record(shared),
          },
        ]
      : []),
    ...flatMap(entries<Rules>(rules), ([rule, entry]) => {
      const stated = getOwn(ruleFiles, rule);

      return stated === undefined
        ? []
        : [
            {
              ...base,
              name: `${name}/${rule}`,
              files: resolveScope(scopes, stated.files ?? files),
              ignores: resolveScope(scopes, stated.ignores ?? []),
              rules: { [rule]: entry },
            },
          ];
    }),
  ];
}
