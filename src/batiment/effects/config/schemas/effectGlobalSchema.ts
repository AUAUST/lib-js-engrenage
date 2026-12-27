import { optional, string, union } from "valibot";

import { closedObjectSchema } from "@auaust/nexus/options";

import { effectRankSchema } from "#batiment/effects/config/schemas/effectRankSchema.ts";

export const effectGlobalSchema = union([
  effectRankSchema,
  closedObjectSchema({
    unit: string(),
    member: optional(string()),
  }),
]);
