import { map } from "@auaust/toolkit/array";

import { pluginName } from "#tools/eslint/constants";
import { resolveScope } from "#tools/eslint/operations/resolveScope.ts";
import { createRuleName } from "#tools/eslint/utils/createRuleName.ts";
import { createTypeAwareLanguageOptions } from "#tools/eslint/utils/createTypeAwareLanguageOptions.ts";
import { resolvePluginName } from "#tools/eslint/utils/resolvePluginName.ts";
import type { ConfigContext } from "#project/config";
import type {
  ConfigObject,
  ResolvedSections,
  Rules,
  ScopeSources,
  SelectedConvention,
} from "#tools/eslint/types";

function createRules(
  {
    category,
    name,
    convention: { delegates, rule, severity },
  }: SelectedConvention,
  sections: ResolvedSections,
  context: ConfigContext,
): Rules {
  const rules: Rules = {};
  const owner = resolvePluginName(category, name);

  for (const delegate of delegates(sections, context)) {
    rules[delegate.upstream] = "off";

    rules[`${owner}/${delegate.name}`] = severity;
  }

  if (rule !== undefined) {
    rules[`${owner}/${createRuleName(name)}`] = severity;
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
