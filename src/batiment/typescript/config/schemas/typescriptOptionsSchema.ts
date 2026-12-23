import { array, optional, picklist } from "valibot";

import { jsxFlavours, moduleExtensions } from "#batiment/typescript/constants";
import { closedObjectSchema } from "#foundation/options";

export const typescriptOptionsSchema = closedObjectSchema({
  tsx: optional(picklist(jsxFlavours)),
  moduleExtensions: optional(array(picklist(moduleExtensions))),
});
