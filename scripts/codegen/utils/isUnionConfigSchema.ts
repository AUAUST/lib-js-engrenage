import type { ConfigSchema, UnionConfigSchema } from "#scripts/codegen/types";

export function isUnionConfigSchema(
  schema: ConfigSchema,
): schema is ConfigSchema & UnionConfigSchema {
  return schema.type === "union";
}
