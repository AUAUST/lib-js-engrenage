import { declare } from "@auaust/nexus/options";
import { freeze } from "@auaust/toolkit/object";

import { reexportSchema } from "#batiment/typescript/config/schemas/reexportSchema.ts";
import { listReexportModes } from "#batiment/typescript/utils/listReexportModes.ts";

export const domainReexportSchema = declare(reexportSchema, {
  description: "How the environment's generated root entry re-exports the domain's entry: as a `namespace` named after its package subpath, `flat`, its names spread among the root's, or both as a list.",
  optional: {
    explain: "`namespace`",
    compute() {
      return freeze(["namespace"] as const);
    },
  },
  adjust(input) {
    return listReexportModes(input);
  },
});
