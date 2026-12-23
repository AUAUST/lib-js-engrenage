import { array } from "valibot";

import { declare } from "#foundation/options";
import { extensionOptionSchema } from "#project/config/config/schemas/extensionOptionSchema.ts";

export const extensionsSchema = declare(array(extensionOptionSchema), {
  description: [
    "Extensions to register beside the built-ins, in this order.",
    "Nested lists are flattened in place, so a package may export several extensions as one list.",
    "A package name lists that package, which states its agent instructions as data in its `./agents` export and needs no extension.",
    "An installed package does nothing until listed here.",
  ],
  optional: { value: [] },
});
