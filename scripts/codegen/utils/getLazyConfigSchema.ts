import { isFunction } from "@auaust/toolkit";

import { isConfigSchema } from "#scripts/codegen/utils/isConfigSchema.ts";
import type { ConfigSchema } from "#scripts/codegen/types/ConfigSchema.ts";

export function getLazyConfigSchema(
  schema: ConfigSchema,
): ConfigSchema | undefined {
  if (
    schema.type !== "lazy" ||
    !("getter" in schema) ||
    !isFunction(schema.getter)
  ) {
    return;
  }

  const target: unknown = schema.getter(undefined);

  return isConfigSchema(target) ? target : undefined;
}
