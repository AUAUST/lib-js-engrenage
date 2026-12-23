import { optional, string, union } from "valibot";

import { effectRankSchema } from "#batiment/effects/config/schemas/effectRankSchema.ts";
import { closedObjectSchema } from "#foundation/options";

export const effectGlobalSchema = union([
  effectRankSchema,
  closedObjectSchema({
    unit: string(),
    member: optional(string()),
  }),
]);
