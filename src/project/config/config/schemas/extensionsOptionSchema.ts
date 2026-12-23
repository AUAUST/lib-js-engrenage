import { array, lazy, type GenericSchema } from "valibot";

import { isPlainObject } from "@auaust/toolkit";

import { extensionChoicesSchema } from "#project/config/config/schemas/extensionChoicesSchema.ts";
import { extensionOptionSchema } from "#project/config/config/schemas/extensionOptionSchema.ts";
import type { ExtensionsOption } from "#project/config/types";

export const extensionsOptionSchema: GenericSchema<
  unknown,
  ExtensionsOption
> = lazy((input): GenericSchema<unknown, ExtensionsOption> => {
  return isPlainObject(input)
    ? extensionChoicesSchema
    : array(extensionOptionSchema);
});
