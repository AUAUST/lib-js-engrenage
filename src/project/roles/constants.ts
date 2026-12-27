import { array, custom, object, optional, picklist, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { isFunction } from "@auaust/toolkit";

import { traits } from "#project/presets/constants";
import type { RolePresetEntry } from "#project/roles/ports";

/**
 * Shape a `roles` contribution is validated against.
 */
export const rolePresetEntry: StandardSchemaV1<
  unknown,
  RolePresetEntry
> = object({
  name: string(),
  load: custom<RolePresetEntry["load"]>(isFunction, "Expected a load function"),
  environments: array(string()),
  traits: optional(array(picklist(traits))),
  languages: optional(array(string())),
});
