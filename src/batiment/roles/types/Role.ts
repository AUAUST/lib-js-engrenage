// @debt `RoleInput` is generated from the same schema; `Role` could be replaced by it
import type { declareRoleContractEntries } from "#batiment/roles/config/declarers/declareRoleContractEntries.ts";
import type { ObjectInput } from "#foundation/options/index.ts";

/**
 * A role: its `name` and its contract, as `structure` roles take it.
 */
export interface Role extends ObjectInput<
  ReturnType<typeof declareRoleContractEntries<Role>>
> {
  readonly name: string;
}
