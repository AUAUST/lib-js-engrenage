import { declareSection } from "#foundation/options";
import { debugSchema } from "#workflows/cli/config/schemas/debugSchema.ts";

export const debugSection = declareSection({
  declaration: debugSchema,
  resolve(input): boolean {
    return debugSchema.resolve(input, undefined, "debug");
  },
});
