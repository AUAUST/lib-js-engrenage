import type { ConfigSchema } from "#scripts/codegen/types/ConfigSchema.ts";

export interface UnionConfigSchema {
  type: "union";
  options: readonly ConfigSchema[];
}
