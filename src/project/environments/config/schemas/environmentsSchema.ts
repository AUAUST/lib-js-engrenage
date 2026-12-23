import { string } from "valibot";

import { declareEnvironmentOptions } from "#batiment/environments";
import { declare, declareObject, declareRecord } from "#foundation/options";
import { environmentTsconfigSchema } from "#project/environments/config/schemas/environmentTsconfigSchema.ts";
import { executionSchema } from "#project/environments/config/schemas/executionSchema.ts";
import { environmentExecutionFields } from "#project/environments/constants";

export const environmentsSchema = declareRecord(
  string(),
  declareObject(
    {
      ...declareEnvironmentOptions(),
      execution: executionSchema,
      bundled: declare(environmentExecutionFields.bundled.wrapped, {
        description: "Whether the environment's code only runs through a bundler pass, instead of its preset's; unset in both, the build tool's for the environments on the package entries, else `false`. It sets the tsconfig `module` and `moduleResolution` to the bundler ones and, on `src`, writes the src aliases to the tsconfig `paths` and allows bundler aliases in `aliases.define`.",
        optional: { value: undefined },
      }),
      tsconfig: environmentTsconfigSchema,
    },
    {
      description: "The registration of one environment: its preset, its tuning and its placements.",
    },
  ),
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
