import { isObject } from "@auaust/toolkit";

import type { ConfigSchema } from "#scripts/codegen/types/ConfigSchema.ts";

export function isConfigSchema(value: unknown): value is ConfigSchema {
  return isObject(value) && "kind" in value && value.kind === "schema";
}
