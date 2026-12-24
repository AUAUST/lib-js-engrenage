import { array, lazy, type GenericSchema } from "valibot";

import { isPlainObject } from "@auaust/toolkit";

import { declare } from "#foundation/options";
import { libraryChoicesSchema, packageNameSchema } from "#nexus/extensions";
import type {
  ExtensionsOption,
  PackageChoices,
} from "#metalbrain/config/types";
import type { PackageName } from "#types";

const listedSchema: GenericSchema<
  unknown,
  PackageName | PackageChoices
> = lazy((input): GenericSchema<unknown, PackageName | PackageChoices> => {
  return isPlainObject(input) ? libraryChoicesSchema : packageNameSchema;
});

const optionSchema: GenericSchema<
  unknown,
  ExtensionsOption
> = lazy((input): GenericSchema<unknown, ExtensionsOption> => {
  return isPlainObject(input) ? libraryChoicesSchema : array(listedSchema);
});

export const extensionsSchema = declare(optionSchema, {
  description: [
    "The installed packages contributing agent instructions, each stating them as data in its `./agents` export, and what the project takes of each.",
    'A map states what to take by package, `agents.instructions` and entry name, `*` standing for the others: `{ "@acme/ui": { "agents.instructions": { "skill/theming": false } } }`.',
    "Naming an installed package in a map lists it; its own choice beats that of `*`, and everything no choice covers is taken.",
    "`@auaust/metalbrain/planning` names planning's instructions, and the planning sheet under `agents.rules`.",
  ],
  optional: { value: [] },
});
