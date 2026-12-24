import {
  array,
  boolean,
  function_,
  literal,
  looseObject,
  minLength,
  never,
  optional,
  picklist,
  pipe,
  string,
  variant,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze } from "@auaust/toolkit/object";

import type { LanguageExtension } from "#batiment/languages/ports";

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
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

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
/**
 * Shape of each entry contributed to the `fields` slot.
 */
export const fieldEntry: StandardSchemaV1 = variant("member", [
  looseObject({
    name: string(),
    member: literal("role"),
    load: function_(),
    complete: optional(function_()),
    print: optional(function_()),
  }),
  looseObject({
    name: string(),
    member: picklist(["domain", "namespace"]),
    load: function_(),
    complete: optional(never("Only a role field takes `complete`")),
    print: optional(never("Only a role field takes `print`")),
  }),
]);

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
