import { declare } from "@auaust/nexus/options";

import { extensionsOptionSchema } from "#project/config/config/schemas/extensionsOptionSchema.ts";

export const extensionsSchema = declare(extensionsOptionSchema, {
  description: [
    "Extensions to register beside the built-ins, in this order, and what the project takes of each library.",
    "Nested lists are flattened in place, so a package may export several extensions as one list.",
    "A package name lists that package, which states its agent instructions as data in its `./agents` export and needs no extension.",
    'A map states what to take by library, slot and entry name, `*` standing for the others: `{ "@auaust/toolkit": { "sync.targets": false } }`.',
    "Naming an installed package in a map lists it; a library's own choice beats that of `*`, and everything no choice covers is taken.",
    "An installed package does nothing until listed here.",
  ],
  optional: { value: [] },
});
