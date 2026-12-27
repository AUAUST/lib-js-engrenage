import { optional, picklist, union } from "valibot";

import { closedObjectSchema } from "@auaust/nexus/options";

import {
  roleExportStyles,
  roleTypeExportStyles,
  roleValueExportStyles,
} from "#batiment/typescript/constants";

export const exportStylesSchema = union([
  picklist(roleExportStyles),
  closedObjectSchema({
    values: optional(picklist(roleValueExportStyles)),
    types: optional(picklist(roleTypeExportStyles)),
  }),
]);
