import { getOwn } from "@auaust/toolkit/object";

import { roleContractDefaults } from "#batiment/roles/constants.ts";
import type { Entity } from "#batiment/structure/index.ts";
import type { DocBudget } from "#project/docs/index.ts";

/**
 * The doc tier the role contract of `entity` names and its budget among `budgets`.
 *
 * @throws {Error} when `budgets` lacks the tier.
 */
export function readDocBudget(
  budgets: Readonly<Record<string, DocBudget>>,
  { role, contract }: Entity,
): { readonly tier: string; readonly budget: DocBudget } {
  const tier = contract?.docs ?? roleContractDefaults.docs;
  const budget = getOwn(budgets, tier);

  if (budget === undefined) {
    throw new Error(
      `The role ${role} names the doc tier "${tier}", which \`docs.budgets\` lacks`,
    );
  }

  return { tier, budget };
}
