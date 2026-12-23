import { every } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { createRuleName } from "#tools/eslint/utils/createRuleName.ts";
import { resolveDelegate } from "#tools/eslint/utils/resolveDelegate.ts";
import { resolvePluginName } from "#tools/eslint/utils/resolvePluginName.ts";
import type { ConfigContext } from "#project/config";
import type { Convention } from "#tools/eslint/ports";
import type { Plugin, ResolvedSections, RuleModule } from "#tools/eslint/types";

export function createPlugins(
  categories: Readonly<Record<string, Readonly<Record<string, Convention>>>>,
  sections: ResolvedSections,
  context: ConfigContext,
): Readonly<Record<string, Plugin>> {
  const plugins: Record<string, { rules: Record<string, RuleModule> }> = {};

  function register(owner: string, name: string, rule: RuleModule) {
    plugins[owner] ??= {
      rules: {},
    };

    if (name in plugins[owner].rules) {
      throw new Error(`Several conventions define the rule "${owner}/${name}"`);
    }

    plugins[owner].rules[name] = rule;
  }

  for (const [category, conventions] of entries(categories)) {
    for (const [name, convention] of entries(conventions)) {
      // @debt a disabled convention reading sections registers no rule, since its sections stay unresolved; a configuration naming one of its rules finds none
      if (!every(convention.sections, sections.has)) {
        continue;
      }

      const owner = resolvePluginName(category, name);

      for (const delegate of convention.delegates(sections, context)) {
        register(owner, delegate.name, resolveDelegate(delegate));
      }

      if (convention.rule !== undefined) {
        register(
          owner,
          createRuleName(name),
          convention.rule(sections, context),
        );
      }
    }
  }

  return plugins;
}
