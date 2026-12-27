import { array, boolean, optional, picklist, record, string } from "valibot";

import { closedObjectSchema } from "@auaust/nexus/options";

import { pluginNames } from "#tools/vitest/constants";

export const optionsSchema = closedObjectSchema({
  isolate: optional(boolean(), true),
  restoreMocks: optional(boolean()),
  plugins: optional(record(picklist(pluginNames), boolean()), {}),
  setupFiles: optional(array(string())),
});
