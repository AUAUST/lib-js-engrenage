import type { ManagedListOption } from "@auaust/nexus/options";

import { declareSection } from "#foundation/options";
import { packageScriptsSchema } from "#project/package/config/schemas/packageScriptsSchema.ts";

export const packageScriptsSection = declareSection({
  declaration: packageScriptsSchema,
  resolve(_input, _config, reading): ManagedListOption<string> | undefined {
    return reading.resolve(undefined);
  },
});
