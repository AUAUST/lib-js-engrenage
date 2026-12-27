import { declareSection } from "#foundation/options";
import { vscodeSchema } from "#tools/vscode/config/schemas/vscodeSchema.ts";
import type { ResolvedVscode } from "#tools/vscode/types";

export const vscodeSection = declareSection({
  declaration: vscodeSchema,
  resolve(_input, _config, reading): ResolvedVscode {
    return reading.resolve(undefined);
  },
});
