import { optional, string, union } from "valibot";

import { closedObjectSchema } from "#foundation/options";

export const effectCeilingsSchema = union([
  string(),
  closedObjectSchema({
    evaluation: optional(string()),
    invocation: optional(string()),
  }),
]);
