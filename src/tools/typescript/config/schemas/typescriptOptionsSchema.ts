import { array, optional, picklist } from "valibot";

import { keys } from "@auaust/toolkit/object";

import { closedObjectSchema } from "#foundation/options";
import { jsxFlavours, moduleExtensions } from "#tools/typescript/constants";

export const typescriptOptionsSchema = closedObjectSchema({
  tsx: optional(picklist(keys(jsxFlavours))),
  moduleExtensions: optional(array(picklist(moduleExtensions))),
});
