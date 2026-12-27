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
import type { HookEntry } from "@auaust/nexus/extensions";

import { stateDirectory } from "#project/config/constants";
import type { SyncDone, SyncTarget } from "#project/sync/ports";
import type { Directory, File } from "#types";

export const syncRecordFile = `${stateDirectory}/sync.json` satisfies File;

/**
 * Directory that held every state file before each owner's own in `.config/`.
 */
export const formerStateDirectory = ".engrenage" satisfies Directory;

export const syncStages = ["generate", "write", "fill", "check"] as const;

export const syncTargetEntry: StandardSchemaV1<unknown, SyncTarget> = object({
  name: string(),
  stage: picklist(syncStages),
  flags: optional(record(string(), string())),
  reads: optional(array(string())),
  produces: optional(array(string())),
  load: custom<SyncTarget["load"]>(isFunction, "Expected a load function"),
});

export const syncDoneEntry: StandardSchemaV1<
  unknown,
  HookEntry<SyncDone>
> = object({
  name: optional(string()),
  load: custom<HookEntry<SyncDone>["load"]>(
    isFunction,
    "Expected a load function",
  ),
});
