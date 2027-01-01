import { custom, literal, object, optional, picklist, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze, isFunction } from "@auaust/toolkit";

import type { GateStage, GateStepEntry } from "#project/gate";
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

/**
 * The stages of the gate, in the order they run.
 */
export const gateStages = freeze([
  "generate",
  "fixes",
  "checks",
  "commands",
  "warnings",
] as const) satisfies readonly GateStage[];

export const gateStepEntry: StandardSchemaV1<unknown, GateStepEntry> = object({
  name: string(),
  stage: picklist(gateStages),
  audience: picklist(["everyone", "agents"]),
  load: custom<GateStepEntry["load"]>(isFunction, "Expected a load function"),
  exclusive: optional(literal(true)),
  check: optional(
    object({
      load: custom<NonNullable<GateStepEntry["check"]>["load"]>(
        isFunction,
        "Expected a load function",
      ),
    }),
  ),
  checkedAtDelivery: optional(literal(true)),
  stop: optional(
    object({
      load: custom<NonNullable<GateStepEntry["stop"]>["load"]>(
        isFunction,
        "Expected a load function",
      ),
    }),
  ),
  selects: optional(
    object({
      load: custom<NonNullable<GateStepEntry["selects"]>["load"]>(
        isFunction,
        "Expected a load function",
      ),
    }),
  ),
});
