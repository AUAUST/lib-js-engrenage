import { array, union, type GenericSchema } from "valibot";

import { globSchema } from "#foundation/options/config/schemas/globSchema.ts";
import type { Glob } from "#types/Glob.ts";
import type { Globs } from "#types/Globs.ts";

/**
 * Accepts one glob or a list of globs.
 */
export const globsSchema: GenericSchema<
  Glob | Globs
> = union([globSchema, array(globSchema)]);
