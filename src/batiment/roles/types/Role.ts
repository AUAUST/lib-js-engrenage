// @debt `RoleInput` is generated from the same schema; `Role` could be replaced by it
import type { ObjectInput } from "@auaust/nexus/options";

import type { declareRoleContractEntries } from "#batiment/roles/config/declarers/declareRoleContractEntries.ts";
import type { RoleFieldInputs } from "#batiment/roles/types/RoleFieldInputs.ts";

/**
 * A role: its `name` and its contract, as `structure` roles take it.
 */
export interface Role
  extends
    ObjectInput<ReturnType<typeof declareRoleContractEntries<Role>>>,
    RoleFieldInputs {
  readonly name: string;
}
