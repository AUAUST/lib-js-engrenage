import { declareSection } from "#foundation/options/index.ts";
import { vscodeSchema } from "#tools/vscode/config/schemas/vscodeSchema.ts";
import type { ResolvedVscode } from "#tools/vscode/types/ResolvedVscode.ts";

export const vscodeSection = declareSection({
  declaration: vscodeSchema,
  resolve(input): ResolvedVscode {
    return vscodeSchema.resolve(input, undefined, "vscode");
  },
});
