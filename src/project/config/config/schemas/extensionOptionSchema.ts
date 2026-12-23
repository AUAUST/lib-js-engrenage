import {
  array,
  lazy,
  pipe,
  regex,
  string,
  union,
  type GenericSchema,
} from "valibot";

import { extensionSchema } from "#project/config/config/schemas/extensionSchema.ts";
import { packageNamePattern } from "#project/config/constants";
import type { ExtensionOption } from "#project/config/types";

export const extensionOptionSchema: GenericSchema<
  unknown,
  ExtensionOption
> = union([
  extensionSchema,
  pipe(string(), regex(packageNamePattern, "Expected an npm package name")),
  array(
    lazy(() => {
      return extensionOptionSchema;
    }),
  ),
]);
