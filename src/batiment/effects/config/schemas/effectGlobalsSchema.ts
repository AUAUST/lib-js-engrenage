import { record, string } from "valibot";

import { effectGlobalSchema } from "#batiment/effects/config/schemas/effectGlobalSchema.ts";

export const effectGlobalsSchema = record(string(), effectGlobalSchema);
