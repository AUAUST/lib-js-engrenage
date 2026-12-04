import { array, union, type GenericSchema } from "valibot";

import { globSchema } from "#foundation/options/config/schemas/globSchema.ts";
import type { Glob, Globs } from "#types";

/**
 * Accepts one glob or a list of globs.
 */
export const globsSchema: GenericSchema<
  Glob | Globs
> = union([globSchema, array(globSchema)]);
