import { array, lazy, type GenericSchema } from "valibot";

import { isArray, isPlainObject, isString } from "@auaust/toolkit";

import { packageNameSchema } from "#nexus/extensions";
import { extensionChoicesSchema } from "#project/config/config/schemas/extensionChoicesSchema.ts";
import { extensionSchema } from "#project/config/config/schemas/extensionSchema.ts";
import type { ExtensionOption } from "#project/config/types";

export const extensionOptionSchema: GenericSchema<
  unknown,
  ExtensionOption
> = lazy((input): GenericSchema<unknown, ExtensionOption> => {
  if (isArray(input)) {
    return array(extensionOptionSchema);
  }

  if (isString(input)) {
    return packageNameSchema;
  }

  return isPlainObject(input) && !isString(input.name)
    ? extensionChoicesSchema
    : extensionSchema;
});
