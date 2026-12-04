import { declareSection } from "#foundation/options/index.ts";
import { visibilitySchema } from "#project/package/config/schemas/visibilitySchema.ts";
import { resolveVisibility } from "#project/package/operations/resolveVisibility.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { Visibility } from "#project/package/types/Visibility.ts";

export const visibilitySection = declareSection({
  declaration: visibilitySchema,
  async resolve(input, config: ConfigResolver): Promise<Visibility> {
    return resolveVisibility(
      visibilitySchema.resolve(input, undefined, "visibility"),
      await config.resolve("packageJson"),
    );
  },
});
