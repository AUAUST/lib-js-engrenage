import { array, lazy, pipe, regex, string, type GenericSchema } from "valibot";

import { isArray, isPlainObject, isString } from "@auaust/toolkit";

import { extensionChoicesSchema } from "#project/config/config/schemas/extensionChoicesSchema.ts";
import { extensionSchema } from "#project/config/config/schemas/extensionSchema.ts";
import { packageNamePattern } from "#project/config/constants";
import type { ExtensionOption } from "#project/config/types";

const packageNameSchema = pipe(
  string(),
  regex(packageNamePattern, "Expected an npm package name"),
);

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
