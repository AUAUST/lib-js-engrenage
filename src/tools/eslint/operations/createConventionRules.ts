import { map } from "@auaust/toolkit/array";

import { pluginName } from "#tools/eslint/constants.ts";
import { resolveScope } from "#tools/eslint/operations/resolveScope.ts";
import { createRuleName } from "#tools/eslint/utils/createRuleName.ts";
import { createTypeAwareLanguageOptions } from "#tools/eslint/utils/createTypeAwareLanguageOptions.ts";
import type { ConfigContext } from "#project/config/index.ts";
import type { ConfigObject } from "#tools/eslint/types/ConfigObject.ts";
import type { ResolvedSections } from "#tools/eslint/types/ResolvedSections.ts";
import type { Rules } from "#tools/eslint/types/Rules.ts";
import type { ScopeSources } from "#tools/eslint/types/ScopeSources.ts";
import type { SelectedConvention } from "#tools/eslint/types/SelectedConvention.ts";

function createRules(
  { name, convention: { delegates, rule, severity } }: SelectedConvention,
  sections: ResolvedSections,
  context: ConfigContext,
): Rules {
  const rules: Rules = {};

  for (const delegate of delegates(sections, context)) {
    rules[delegate.upstream] = "off";

    rules[`${pluginName}/${delegate.name}`] = severity;
  }

  if (rule !== undefined) {
    rules[`${pluginName}/${createRuleName(name)}`] = severity;
  }

  return rules;
}

export function createConventionRules({
  selected,
  sections,
  scopes,
  context,
}: {
  selected: readonly SelectedConvention[];
  sections: ResolvedSections;
  scopes: ScopeSources;
  context: ConfigContext;
}): ConfigObject[] {
  return map(selected, (entry) => {
    const { category, name, convention } = entry;

    return {
      name: `${pluginName}/${category}/${name}`,
      files: resolveScope(scopes, convention.files),
      ignores: resolveScope(scopes, convention.ignores),
      ...(convention.typeAware && {
        languageOptions: createTypeAwareLanguageOptions(context.root),
      }),
      rules: createRules(entry, sections, context),
    };
  });
}
