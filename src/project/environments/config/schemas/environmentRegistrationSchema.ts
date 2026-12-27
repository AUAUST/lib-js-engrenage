import { declare, declareObject, type Resolution } from "@auaust/nexus/options";
import { freeze, keys, omit } from "@auaust/toolkit/object";

import { declareEnvironmentOptions } from "#batiment/environments";
import { environmentTsconfigSchema } from "#project/environments/config/schemas/environmentTsconfigSchema.ts";
import { executionSchema } from "#project/environments/config/schemas/executionSchema.ts";
import { environmentExecutionFields } from "#project/environments/constants";
import type { NodeContext } from "#batiment/scopes";

const declaredRegistration = declareObject(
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
    loose: true,
    description: "The registration of one environment: its preset, its tuning and its placements.",
  },
);

/**
 * An environment registration, whose schema accepts any key: the namespace
 * contract, which knows the contributed fields, refuses the undeclared ones as
 * the registration resolves.
 */
export const environmentRegistrationSchema = freeze({
  ...declaredRegistration,
  resolve(
    input: unknown,
    resolution: Resolution<
      Parameters<typeof declaredRegistration.resolve>[1]["context"] &
        NodeContext
    >,
  ) {
    return freeze({
      ...declaredRegistration.resolve(input, resolution),
      contributed: resolution.context.structureContract.namespace.resolveFields(
        omit(input ?? {}, ...keys(declaredRegistration.entries)),
        resolution,
      ),
    });
  },
});
