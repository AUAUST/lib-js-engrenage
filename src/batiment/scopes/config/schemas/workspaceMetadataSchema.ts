import { string } from "valibot";

import { declare, declareObject } from "@auaust/nexus/options";

import { debtSchema } from "#batiment/members";
import { schemaReferenceSchema } from "#batiment/scopes/config/schemas/schemaReferenceSchema.ts";

export const workspaceMetadataSchema = declareObject({
  $schema: schemaReferenceSchema,
  purpose: declare(string(), {
    description: "One line stating what the workspace holds.",
    optional: { value: undefined },
  }),
  debt: debtSchema,
});
