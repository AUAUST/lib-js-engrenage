import { declare } from "@auaust/nexus/options";

import { reexportSchema } from "#batiment/typescript/config/schemas/reexportSchema.ts";

export const roleReexportSchema = declare(reexportSchema, {
  description: "How the environment's generated root entry re-exports the role's barrel: as a `namespace` named after its directory, `flat`, its names spread among the root's, or both as a list. Only a global role with `index` takes it; unset, the root entry does not re-export the barrel.",
  optional: { value: undefined },
});
