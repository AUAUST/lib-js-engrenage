import type { GenericSchema } from "valibot";

import { declareRoleContractEntries } from "#batiment/roles/config/declarers/declareRoleContractEntries.ts";
import { declareObject } from "#foundation/options";
import type { Role } from "#batiment/roles/types";

/**
 * The options batiment itself declares on a role, accepting any other key: the
 * role contract, which knows the contributed fields, refuses the undeclared ones.
 */
export const roleSchema = declareObject(
  declareRoleContractEntries((): GenericSchema<Role> => roleSchema.schema),
  {
    description: "A role: its `name` and contract, usually built by a role preset.",
    loose: true,
  },
);
