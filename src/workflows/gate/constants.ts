import {
  function_,
  literal,
  looseObject,
  optional,
  picklist,
  string,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze } from "@auaust/toolkit/object";

import type { File, PackageName } from "#types";

export const gateCache = "gate" satisfies PackageName;

/**
 * File of the gate cache holding the failures a staged gate deferred to
 * the commit's message.
 */
export const deferredFailuresFile = "deferred.json" satisfies File;

export const gateBookkeepingGroups = freeze({
  stamp: "stamp",
  tree: "tree",
} as const);

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
export const gateStepEntry: StandardSchemaV1 = looseObject({
  name: string(),
  stage: string(),
  audience: picklist(["everyone", "agents"]),
  load: function_(),
  exclusive: optional(literal(true)),
  check: optional(looseObject({ load: function_() })),
});

// @debt a commit subject makes a text query of two or three leaves, whose similarities run higher than a whole entry's, so commit hints keep their own threshold instead of a similarity normalized by query length
export const commitSimilarityThreshold = 0.4;
