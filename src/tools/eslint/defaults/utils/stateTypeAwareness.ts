import type { RuleModule } from "#tools/eslint/types";

/**
 * `rule` stating whether it needs type information, which decides the packs that
 * may set it and the option that skips it.
 */
export function stateTypeAwareness(
  rule: RuleModule,
  typeAware: boolean,
): RuleModule {
  // @debt ESLint types a rule's `docs` without the `requiresTypeChecking` field typescript-eslint established
  const docs: object = {
    ...rule.meta?.docs,
    requiresTypeChecking: typeAware,
  };

  return {
    ...rule,
    meta: { ...rule.meta, docs },
  };
}
