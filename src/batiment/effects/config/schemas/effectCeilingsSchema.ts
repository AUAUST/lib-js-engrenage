import { optional, string, union } from "valibot";

import { closedObjectSchema } from "@auaust/nexus/options";

export const effectCeilingsSchema = union([
  string(),
  closedObjectSchema({
    evaluation: optional(string()),
    invocation: optional(string()),
  }),
]);
