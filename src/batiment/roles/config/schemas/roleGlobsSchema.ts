import { array, union, type GenericSchema } from "valibot";

import { globSchema } from "#foundation/options";
import type { Glob, Globs } from "#types";

export const roleGlobsSchema: GenericSchema<Glob | Globs> = union(
  [globSchema, array(globSchema)],
  "Expected a glob or a list of globs, placeholders such as `<domain>` filled per location",
);
