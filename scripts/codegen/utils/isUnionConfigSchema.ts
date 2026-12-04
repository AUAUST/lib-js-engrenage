import type { ConfigSchema } from "#scripts/codegen/types/ConfigSchema.ts";
import type { UnionConfigSchema } from "#scripts/codegen/types/UnionConfigSchema.ts";

export function isUnionConfigSchema(
  schema: ConfigSchema,
): schema is ConfigSchema & UnionConfigSchema {
  return schema.type === "union";
}
