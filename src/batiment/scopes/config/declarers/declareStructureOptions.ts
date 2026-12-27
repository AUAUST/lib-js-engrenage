import { array, picklist } from "valibot";

import { declare } from "@auaust/nexus/options";

import { declareNamespaceKind } from "#batiment/scopes/config/declarers/declareNamespaceKind.ts";
import { namespaceSchema } from "#batiment/scopes/config/schemas/namespaceSchema.ts";
import { directorySchema } from "#foundation/options";

export function declareStructureOptions() {
  return {
    kind: declareNamespaceKind(),
    structure: namespaceSchema,
    optOut: declare(array(directorySchema), {
      description: "Directories, relative to the environment directory, that are never read as roles even though their name is one.",
      optional: { value: [] },
    }),
    strictness: declare(picklist(["strict", "loose"]), {
      description: "`strict` expects every directory to be classified; under `loose`, unclassified directories count as plain domains.",
      optional: { value: "strict" },
    }),
  };
}
