import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import { runtimeSchema } from "#project/environments/config/schemas/runtimeSchema.ts";
import type { ResolvedRuntimeSettings } from "#project/config";

export const runtimeSection = declareSection({
  declaration: runtimeSchema,
  resolve(_input, _config, reading): ResolvedRuntimeSettings {
    const { node } = reading.resolve(undefined);

    return freeze({ node });
  },
});
