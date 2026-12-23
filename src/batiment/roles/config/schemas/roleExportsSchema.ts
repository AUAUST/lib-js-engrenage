import { optional, picklist, union } from "valibot";

import {
  roleExportStyles,
  roleTypeExportStyles,
  roleValueExportStyles,
} from "#batiment/roles/constants";
import { closedObjectSchema } from "#foundation/options";

export const roleExportsSchema = union([
  picklist(roleExportStyles),
  closedObjectSchema({
    values: optional(picklist(roleValueExportStyles)),
    types: optional(picklist(roleTypeExportStyles)),
  }),
]);
