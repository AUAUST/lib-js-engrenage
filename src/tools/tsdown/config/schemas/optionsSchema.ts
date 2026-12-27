import {
  array,
  boolean,
  optional,
  picklist,
  pipe,
  readonly,
  record,
  string,
} from "valibot";

import { closedObjectSchema } from "@auaust/nexus/options";

import { pluginNames } from "#tools/tsdown/constants";

export const optionsSchema = closedObjectSchema({
  bundle: optional(pipe(array(string()), readonly())),
  plugins: optional(record(picklist(pluginNames), boolean()), {}),
});
