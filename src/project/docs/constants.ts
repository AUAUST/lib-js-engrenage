import { function_, looseObject, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze } from "@auaust/toolkit/object";

import { roleContractDefaults } from "#batiment/roles/constants";

// @debt typed as StandardSchemaV1 to pass auaust/readonly-constants, erasing the validator's output type
export const tagSetEntry: StandardSchemaV1 = looseObject({
  name: string(),
  load: function_(),
});

export const surfaceReaches = freeze(["package", "domain", "module"] as const);

export const docReaches = freeze([...surfaceReaches, "surface"] as const);

export const docRequirements = freeze(["off", "info", "warn"] as const);

export const specDocTier = "spec";

export const docBudgets = freeze({
  [specDocTier]: freeze({
    declaration: 100,
    member: 50,
    require: "warn",
    reach: "module",
  }),
  [roleContractDefaults.docs]: freeze({
    declaration: 50,
    member: 25,
    require: "info",
    reach: "surface",
  }),
  helper: freeze({
    declaration: 30,
    member: 20,
    require: "info",
    reach: "surface",
  }),
} as const);

export const docOverrun = 2;
