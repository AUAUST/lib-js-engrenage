import { join, sort } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import type { ConfigSchema, ObjectConfigSchema } from "#scripts/codegen/types";

const adjustmentKeys = ["append", "exclude", "prepend"];

export function isListAdjustmentSchema(schema: ConfigSchema): boolean {
  const { entries } = schema as ConfigSchema & Partial<ObjectConfigSchema>;

  return (
    schema.type === "strict_object" &&
    entries !== undefined &&
    join(sort(keys(entries))) === join(adjustmentKeys)
  );
}
