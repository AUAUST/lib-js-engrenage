import { every } from "@auaust/toolkit/array";
import { entries, values } from "@auaust/toolkit/object";

import { createRuleName } from "#tools/eslint/utils/createRuleName.ts";
import { resolveDelegate } from "#tools/eslint/utils/resolveDelegate.ts";
import type { ConfigContext } from "#project/config/index.ts";
import type { Convention } from "#tools/eslint/ports/Convention.ts";
import type { Plugin } from "#tools/eslint/types/Plugin.ts";
import type { ResolvedSections } from "#tools/eslint/types/ResolvedSections.ts";
import type { RuleModule } from "#tools/eslint/types/RuleModule.ts";

export function createPlugin(
  categories: Readonly<Record<string, Readonly<Record<string, Convention>>>>,
  sections: ResolvedSections,
  context: ConfigContext,
): Plugin {
  const rules: Record<string, RuleModule> = {};

  function register(name: string, rule: RuleModule) {
    if (name in rules) {
      throw new Error(`Several conventions define the rule "${name}"`);
    }

    rules[name] = rule;
  }

  for (const conventions of values(categories)) {
    for (const [name, convention] of entries(conventions)) {
      // @debt a disabled convention reading sections registers no rule, since its sections stay unresolved; a configuration naming one of its rules finds none
      if (!every(convention.sections, sections.has)) {
        continue;
      }

      for (const delegate of convention.delegates(sections, context)) {
        register(delegate.name, resolveDelegate(delegate));
      }

      if (convention.rule !== undefined) {
        register(createRuleName(name), convention.rule(sections, context));
      }
    }
  }

  return {
    rules,
  };
}
