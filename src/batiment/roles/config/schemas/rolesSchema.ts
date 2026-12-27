import { array, pipe, readonly, type GenericSchema } from "valibot";

import { declare } from "@auaust/nexus/options";

import { roleSchema } from "#batiment/roles/config/schemas/roleSchema.ts";
import type { RoleContract } from "#batiment/roles/apis";
import type { Role } from "#batiment/roles/types";

const declaredRole: GenericSchema<Role> = roleSchema.schema;

export const rolesSchema = declare(pipe(array(declaredRole), readonly()), {
  description: "Roles added to the environment's default roles, a role replacing the default of its name.",
  schema({ roleContract }: { roleContract: RoleContract }) {
    return array(roleContract.schema);
  },
  optional: { value: [] },
});
