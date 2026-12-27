import type { GenericSchema } from "valibot";

import { declareObject } from "@auaust/nexus/options";

import { declareRoleContractEntries } from "#batiment/roles/config/declarers/declareRoleContractEntries.ts";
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
