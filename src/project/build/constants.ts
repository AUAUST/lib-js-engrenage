import {
  array,
  boolean,
  custom,
  object,
  optional,
  picklist,
  record,
  string,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { isFunction, isPlainObject } from "@auaust/toolkit";

import { stateDirectory } from "#project/config/constants";
import { executionGlobals } from "#project/environments/constants";
import type { EffectGlobals, EffectRanks } from "#batiment/effects";
import type { BuildTool } from "#project/build/ports";
import type { File } from "#types";

export const emittedManifestFile = "emitted.json";

/**
 * Record of the sources the last build read and the commit it ran at, telling
 * whether that build is stale.
 */
export const buildSourcesFile = `${stateDirectory}/build-sources.json` satisfies File;

export const defaultBuildClean = "all" as const;

export const defaultSourcemap = true;

export const buildToolEntry: StandardSchemaV1<unknown, BuildTool> = object({
  name: string(),
  package: string(),
  outDir: optional(string()),
  bundled: optional(boolean()),
  types: optional(record(picklist(executionGlobals), array(string()))),
  // @debt `globals` and `imports` are checked only as records here, since constants cannot load the effects schemas; their ranks reach lint unvalidated
  globals: optional(
    record(
      picklist(executionGlobals),
      custom<EffectGlobals>(isPlainObject, "Expected ranks by global"),
    ),
  ),
  imports: optional(
    custom<EffectRanks>(isPlainObject, "Expected ranks by import"),
  ),
  loaders: optional(
    custom<NonNullable<BuildTool["loaders"]>>(
      isFunction,
      "Expected a function resolving module loaders",
    ),
  ),
});
