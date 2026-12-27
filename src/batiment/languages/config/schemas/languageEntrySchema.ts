import {
  array,
  boolean,
  custom,
  minLength,
  object,
  optional,
  pipe,
  string,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { isFunction } from "@auaust/toolkit";

import type { LanguageEntry } from "#batiment/languages/ports";

/**
 * Shape of each entry contributed to the `languages` slot.
 */
export const languageEntrySchema: StandardSchemaV1<
  unknown,
  LanguageEntry
> = object({
  name: string(),
  extensions: pipe(array(string()), minLength(1)),
  indexFile: optional(string()),
  modules: optional(boolean()),
  declarations: optional(string()),
  configure: optional(
    custom<NonNullable<LanguageEntry["configure"]>>(
      isFunction,
      "Expected a load function",
    ),
  ),
});
