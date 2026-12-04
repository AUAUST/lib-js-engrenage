import { array, optional, picklist, strictObject } from "valibot";

import { keys } from "@auaust/toolkit/object";

import { jsxFlavours, moduleExtensions } from "#tools/typescript/constants.ts";

export const typescriptOptionsSchema = strictObject({
  tsx: optional(picklist(keys(jsxFlavours))),
  moduleExtensions: optional(array(picklist(moduleExtensions))),
});
