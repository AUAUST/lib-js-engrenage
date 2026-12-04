import { isObject } from "@auaust/toolkit";

import type { ConfigSchema } from "#scripts/codegen/types";

export function isConfigSchema(value: unknown): value is ConfigSchema {
  return isObject(value) && "kind" in value && value.kind === "schema";
}
