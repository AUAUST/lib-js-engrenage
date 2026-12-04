import {
  array,
  boolean,
  function_,
  looseObject,
  optional,
  picklist,
  string,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze } from "@auaust/toolkit/object";

import { engrenage, pnpmWorkspaceFile } from "#constants";
import { metalbrain } from "#metalbrain/instructions/constants.ts";
import { gitDirectory } from "#tools/git/constants.ts";
import type { HookRoots } from "#metalbrain/runtimes/index.ts";

/**
 * Sync target writing the agent instructions.
 */
export const agentsTarget = "agents";

/**
 * Filler of each `@compass` marker: the project's `agents.compass`, or a
 * request to write one.
 */
export const compassFiller = "compass";

// @debt the missing-Compass text sits in `templates/`, which holds the starting content of agent files, because fragment conditions know only extensions and files, not config values
/**
 * Data path of the text filling the Compass block when the config sets no
 * `agents.compass`.
 */
export const missingCompassTemplate = `${engrenage}/${metalbrain}/templates/compass.md`;

/**
 * Markers where a hook command, run from any directory, finds the project root.
 */
export const hookRoots: HookRoots = freeze({
  repository: gitDirectory,
  workspace: pnpmWorkspaceFile,
});

// @debt typed as StandardSchemaV1 to pass auaust/readonly-constants, erasing the validator's output type
/**
 * Shape of each entry contributed to the `agents.runtimes` slot.
 */
export const agentRuntimeEntry: StandardSchemaV1 = looseObject({
  name: string(),
  title: optional(string()),
  dispatcher: optional(looseObject({ load: function_() })),
  skills: optional(string()),
  agents: optional(string()),
});

// @debt typed as StandardSchemaV1 to pass auaust/readonly-constants, erasing the validator's output type
/**
 * Shape of each entry contributed to the `agents.fillers` and `agents.rules`
 * slots: a named loader.
 */
export const agentLoaderEntry: StandardSchemaV1 = looseObject({
  name: string(),
  load: function_(),
});

// @debt restates the `InstructionEntry` port as a schema, typed as StandardSchemaV1 to pass auaust/readonly-constants
/**
 * Shape of each entry contributed to the `agents.instructions` slot.
 */
export const instructionEntry: StandardSchemaV1 = looseObject({
  kind: picklist(["section", "rule", "skill"]),
  name: string(),
  category: string(),
  default: optional(boolean()),
  when: optional(function_()),
  paths: optional(array(string())),
  invocation: optional(picklist(["explicit", "implicit"])),
  formerly: optional(array(string())),
});

/**
 * Message telling a config that names Codex how to drop it.
 */
export const codexRemoval = "Codex support was removed; drop it from the config, then run engrenage sync to delete the Codex files it generated";

/**
 * Message rejecting each agent runtime whose support was removed, by the name a
 * config may still prefer.
 */
export const removedRuntimes: Readonly<Record<string, string>> = freeze({
  codex: codexRemoval,
});

/**
 * Command installing a default agent rule, given its name.
 */
export const addRuleCommand = "pnpm metalbrain agents rules add";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export {
  markdownBlocks,
  rulesDirectory,
} from "#metalbrain/instructions/constants.ts";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export { recordFiles } from "#metalbrain/kinds/constants.ts";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export { statsDirectory } from "#metalbrain/runtimes/constants.ts";
