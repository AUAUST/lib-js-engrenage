import type { ResolvedRoleFields } from "#batiment/roles/types/ResolvedRoleFields.ts";
import type { ResolvedRoleOptions } from "#batiment/roles/types/ResolvedRoleOptions.ts";

/**
 * A role's contract with every option of its preset and configuration resolved,
 * unset optional ones left `undefined`, and the fields extensions contribute.
 *
 * @experimental
 */
export interface ResolvedRoleContract
  extends ResolvedRoleOptions, ResolvedRoleFields {}
