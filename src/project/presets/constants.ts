import {
  array,
  custom,
  object,
  optional,
  picklist,
  record,
  string,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { isFunction } from "@auaust/toolkit";
import { freeze } from "@auaust/toolkit/object";

import type { PresetEntry } from "#project/presets/ports";

export const traits = freeze(["published"] as const);

export const presetEntry: StandardSchemaV1<unknown, PresetEntry> = object({
  name: string(),
  traits: array(picklist(traits)),
  prefers: optional(record(string(), string())),
  load: optional(
    custom<NonNullable<PresetEntry["load"]>>(
      isFunction,
      "Expected a load function",
    ),
  ),
});
