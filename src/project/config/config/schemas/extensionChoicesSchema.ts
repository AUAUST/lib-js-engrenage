import type { GenericSchema } from "valibot";

import { libraryChoicesSchema } from "#nexus/extensions";
import type { ExtensionChoices } from "#project/config/types";

export const extensionChoicesSchema: GenericSchema<
  unknown,
  ExtensionChoices
> = libraryChoicesSchema;
