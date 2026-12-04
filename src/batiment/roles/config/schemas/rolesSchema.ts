import { array, pipe, readonly } from "valibot";

import { roleSchema } from "#batiment/roles/config/schemas/roleSchema.ts";
import { declare } from "#foundation/options/index.ts";

export const rolesSchema = declare(pipe(array(roleSchema.schema), readonly()), {
  description: "Roles added to the environment's default roles, a role replacing the default of its name.",
  optional: { value: [] },
});
