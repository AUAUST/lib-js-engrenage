import {
  array,
  boolean,
  looseObject,
  optional,
  picklist,
  record,
  string,
  unknown,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { stateDirectory } from "#project/config/constants";
import { executionGlobals } from "#project/environments/constants";
import type { File } from "#types";

export const emittedManifestFile = "emitted.json";

/**
 * Record of the sources the last build read and the commit it ran at, telling
 * whether that build is stale.
 */
export const buildSourcesFile = `${stateDirectory}/build-sources.json` satisfies File;

export const defaultBuildClean = "all" as const;

export const defaultSourcemap = true;

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
export const buildToolEntry: StandardSchemaV1 = looseObject({
  name: string(),
  package: string(),
  outDir: optional(string()),
  bundled: optional(boolean()),
  types: optional(record(picklist(executionGlobals), array(string()))),
  // @debt `globals` and `imports` are checked only as records here, since constants cannot load the effects schemas; their ranks reach lint unvalidated
  globals: optional(
    record(picklist(executionGlobals), record(string(), unknown())),
  ),
  imports: optional(record(string(), unknown())),
});
