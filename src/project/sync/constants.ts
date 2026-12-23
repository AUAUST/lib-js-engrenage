import {
  array,
  function_,
  looseObject,
  optional,
  picklist,
  record,
  string,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { stateDirectory } from "#project/config/constants";
import type { Directory, File } from "#types";

export const syncRecordFile = `${stateDirectory}/sync.json` satisfies File;

/**
 * Directory that held every state file before each owner's own in `.config/`.
 */
export const formerStateDirectory = ".engrenage" satisfies Directory;

export const syncStages = ["generate", "write", "fill", "check"] as const;

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
export const syncTargetEntry: StandardSchemaV1 = looseObject({
  name: string(),
  stage: picklist(syncStages),
  flags: optional(record(string(), string())),
  reads: optional(array(string())),
  produces: optional(array(string())),
  load: function_(),
});

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
export const syncDoneEntry: StandardSchemaV1 = looseObject({
  name: optional(string()),
  load: function_(),
});
