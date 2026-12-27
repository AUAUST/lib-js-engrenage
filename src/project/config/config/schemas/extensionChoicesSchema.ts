import type { GenericSchema } from "valibot";

import { libraryChoicesSchema } from "@auaust/nexus/extensions/schemas";

import type { ExtensionChoices } from "#project/config/types";

export const extensionChoicesSchema: GenericSchema<
  unknown,
  ExtensionChoices
> = libraryChoicesSchema;
