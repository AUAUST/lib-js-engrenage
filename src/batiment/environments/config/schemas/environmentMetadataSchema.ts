import { string } from "valibot";

import { declare, declareObject } from "@auaust/nexus/options";

import { schemaReferenceSchema } from "#batiment/scopes";

export const environmentMetadataSchema = declareObject({
  $schema: schemaReferenceSchema,
  environment: declare(string(), {
    description: "Name of the registered environment placed on the directory, covering its subtree.",
  }),
}).schema;
