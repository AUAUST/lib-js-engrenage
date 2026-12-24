import { exportGroups } from "#project/format";
import { replaceRule } from "#tools/eslint/defaults/utils/replaceRule.ts";
import type { RuleOptions } from "#tools/eslint/defaults/types";

type CustomGroup = NonNullable<
  NonNullable<RuleOptions<"perfectionist/sort-exports">[0]>["customGroups"]
>[number];

export const sortExports = replaceRule("perfectionist/sort-exports", [
  {
    type: "natural",
    customGroups: exportGroups
      .filter(({ wildcard }) => wildcard)
      .map(({ name, typeOnly }): CustomGroup => {
        return {
          groupName: name,
          selector: "export",
          modifiers: ["wildcard", typeOnly ? "type" : "value"],
        };
      }),
    groups: exportGroups.map(({ name }) => name),
    newlinesBetween: "ignore",
    partitionByComment: true,
  },
]);
