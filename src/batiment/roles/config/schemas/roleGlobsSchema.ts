import { array, union, type GenericSchema } from "valibot";

import { globSchema } from "#foundation/options/index.ts";
import type { Glob } from "#types/Glob.ts";
import type { Globs } from "#types/Globs.ts";

export const roleGlobsSchema: GenericSchema<Glob | Globs> = union(
  [globSchema, array(globSchema)],
  "Expected a glob or a list of globs, placeholders such as `<domain>` filled per location",
);
