import { string } from "valibot";

import { declareRecord } from "@auaust/nexus/options";

import { environmentRegistrationSchema } from "#project/environments/config/schemas/environmentRegistrationSchema.ts";

export const environmentsSchema = declareRecord(
  string(),
  environmentRegistrationSchema,
  {
    description: [
      "Environments of the project by name, each registering an environment preset placed on directories and root files.",
      "An entry named after a built-in environment adjusts its default registration field by field.",
    ],
    optional: {
      value: {},
    },
  },
);
