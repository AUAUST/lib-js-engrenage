import { optional, picklist, union } from "valibot";

import {
  roleExportStyles,
  roleTypeExportStyles,
  roleValueExportStyles,
} from "#batiment/typescript/constants";
import { closedObjectSchema } from "#foundation/options";

export const exportStylesSchema = union([
  picklist(roleExportStyles),
  closedObjectSchema({
    values: optional(picklist(roleValueExportStyles)),
    types: optional(picklist(roleTypeExportStyles)),
  }),
]);
