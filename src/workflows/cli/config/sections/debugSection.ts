import { declareSection } from "#foundation/options";
import { debugSchema } from "#workflows/cli/config/schemas/debugSchema.ts";

export const debugSection = declareSection({
  declaration: debugSchema,
  resolve(_input, _config, reading): boolean {
    return reading.resolve(undefined);
  },
});
