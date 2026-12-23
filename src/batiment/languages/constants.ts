import {
  array,
  boolean,
  function_,
  looseObject,
  minLength,
  optional,
  picklist,
  pipe,
  string,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze } from "@auaust/toolkit/object";

import type { LanguageExtension } from "#batiment/languages/ports";

// @debt typed as StandardSchemaV1 to pass auaust/readonly-constants, erasing the validator's output type
/**
 * Shape of each entry contributed to the `languages` slot.
 */
export const languageEntry: StandardSchemaV1 = looseObject({
  name: string(),
  extensions: pipe(array(string()), minLength(1)),
  indexFile: optional(string()),
  modules: optional(boolean()),
  declarations: optional(string()),
  configure: optional(function_()),
});

// @debt typed as StandardSchemaV1 to pass auaust/readonly-constants, erasing the validator's output type
/**
 * Shape of each entry contributed to the `fields` slot.
 */
export const fieldEntry: StandardSchemaV1 = looseObject({
  name: string(),
  member: picklist(["role", "domain"]),
  load: function_(),
});

/**
 * The language extension every language registry collects first, owning the
 * `languages` and `fields` slots.
 */
export const languagesExtension = freeze({
  name: "batiment/languages",
  owns: freeze({
    slots: freeze({
      languages: freeze({ entry: languageEntry }),
      fields: freeze({ entry: fieldEntry, nameScope: "member" }),
    }),
  }),
}) satisfies LanguageExtension;
