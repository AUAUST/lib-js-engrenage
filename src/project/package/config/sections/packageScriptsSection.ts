import type { ManagedListOption } from "@auaust/nexus/options";

import { declareSection } from "#foundation/options";
import { packageScriptsSchema } from "#project/package/config/schemas/packageScriptsSchema.ts";

export const packageScriptsSection = declareSection({
  declaration: packageScriptsSchema,
  resolve(input): ManagedListOption<string> | undefined {
    return packageScriptsSchema.resolve(input, undefined, "packageScripts");
  },
});
