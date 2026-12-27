import {
  custom,
  literal,
  never,
  object,
  optional,
  picklist,
  string,
  variant,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { isFunction } from "@auaust/toolkit";

import type { FieldEntry } from "#batiment/languages/ports";

const missingLoad = "Expected a load function";

const loadSchema = custom<FieldEntry["load"]>(isFunction, missingLoad);

/**
 * Shape of each entry contributed to the `fields` slot.
 */
export const fieldEntrySchema: StandardSchemaV1<
  unknown,
  FieldEntry
> = variant("member", [
  object({
    name: string(),
    member: literal("role"),
    load: loadSchema,
    complete: optional(
      custom<NonNullable<FieldEntry["complete"]>>(isFunction, missingLoad),
    ),
    print: optional(
      custom<NonNullable<FieldEntry["print"]>>(isFunction, missingLoad),
    ),
  }),
  object({
    name: string(),
    member: picklist(["domain", "namespace"]),
    load: loadSchema,
    complete: optional(never("Only a role field takes `complete`")),
    print: optional(never("Only a role field takes `print`")),
  }),
]);
