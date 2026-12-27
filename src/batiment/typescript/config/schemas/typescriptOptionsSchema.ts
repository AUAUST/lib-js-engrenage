import { array, optional, picklist } from "valibot";

import { closedObjectSchema } from "@auaust/nexus/options";

import { jsxFlavours, moduleExtensions } from "#batiment/typescript/constants";

export const typescriptOptionsSchema = closedObjectSchema({
  tsx: optional(picklist(jsxFlavours)),
  moduleExtensions: optional(array(picklist(moduleExtensions))),
});
