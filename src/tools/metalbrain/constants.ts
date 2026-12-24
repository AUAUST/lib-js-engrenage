import {
  array,
  boolean,
  function_,
  looseObject,
  optional,
  picklist,
  record,
  string,
  union,
} from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze } from "@auaust/toolkit/object";

import { pnpmWorkspaceFile } from "#constants";
import {
  readNeeds,
  wordCapsFileName,
} from "#metalbrain/instructions/constants";
import { metalbrainStateDirectory } from "#metalbrain/workspace/constants";
import { gitDirectory } from "#tools/git/constants";
import type { InstructionEntry } from "#metalbrain/instructions";
import type { HookRoots } from "#metalbrain/runtimes";
import type { PackageSource } from "#nexus/extensions";
import type { File } from "#types";

/**
 * Sync target writing the agent instructions.
 */
export const agentsTarget = "agents";

/**
 * State file holding each role's cap on the project's own words it always loads,
 * which sync lowers as roles shrink.
 */
export const wordCapsFile = `${metalbrainStateDirectory}/${wordCapsFileName}` satisfies File;

/**
 * Filler of each `@compass` marker: the project's `agents.compass`, or a
 * request to write one.
 */
export const compassFiller = "compass";

/**
 * Text filling the Compass block when the config sets no `agents.compass`.
 */
export const missingCompass = "The project states no Compass yet. In the main session, before acting on the first request, draft with the user a paragraph stating what the project does, set it as `agents.compass` in the engrenage config, then run `pnpm engrenage sync`.";

/**
 * Command applying a changed option to the project's instruction files.
 */
export const syncCommand = "engrenage sync";

/**
 * Markers where a hook command, run from any directory, finds the project root.
 */
export const hookRoots: HookRoots = freeze({
  repository: gitDirectory,
  workspace: pnpmWorkspaceFile,
});

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
/**
 * Shape of each entry contributed to the `agents.runtimes` slot.
 */
export const agentRuntimeEntry: StandardSchemaV1 = looseObject({
  name: string(),
  title: optional(string()),
  dispatcher: optional(looseObject({ load: function_() })),
  skills: optional(string()),
  agents: optional(string()),
  frontmatter: optional(looseObject({ load: function_() })),
  files: optional(looseObject({ load: function_() })),
  instructions: optional(string()),
  settings: optional(looseObject({ load: function_() })),
  variables: optional(
    looseObject({
      shell: optional(string()),
      session: optional(string()),
      headless: optional(
        looseObject({ prefix: string(), kept: array(string()) }),
      ),
    }),
  ),
});

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
/**
 * Shape of each entry contributed to the `agents.fillers` and `agents.rules`
 * slots: a named loader.
 */
export const agentLoaderEntry: StandardSchemaV1 = looseObject({
  name: string(),
  load: function_(),
});

/**
 * Where a listed package states its instructions.
 */
export const agentsPackageSource = freeze({
  path: "agents",
  key: "instructions",
} as const) satisfies PackageSource;

// @debt restates the `InstructionEntry` port as a schema, typed as StandardSchemaV1 to pass batiment/readonly-constants
/**
 * Shape of each entry contributed to the `agents.instructions` slot.
 */
export const instructionEntry: StandardSchemaV1 = looseObject({
  kind: picklist(["section", "rule", "skill", "agent"]),
  name: string(),
  category: string(),
  default: optional(boolean()),
  when: optional(function_()),
  paths: optional(union([array(string()), function_()])),
  invocation: optional(picklist(["explicit", "implicit"])),
  description: optional(string()),
  body: optional(string()),
  readings: optional(record(string(), picklist(readNeeds))),
  readers: optional(record(string(), picklist(readNeeds))),
});

const codeReaders = freeze({
  "skills/debugging": "always",
  "skills/implement": "always",
  "skills/merging": "always",
} as const);

/**
 * The instruction entries on engrenage's tools and AUAUST's code conventions.
 */
export const engrenageInstructions = freeze([
  {
    kind: "section",
    name: "environment",
    category: "workflow",
    default: true,
  },
  {
    kind: "section",
    name: "auaust-libraries",
    category: "tools-dependencies",
    default: true,
  },
  {
    kind: "section",
    name: "verification",
    category: "workflow",
    default: true,
  },
  {
    kind: "rule",
    name: "changesets",
    category: "tools-dependencies",
    paths: [".changeset/**"],
  },
  {
    kind: "rule",
    name: "typescript",
    category: "coding-style",
    default: true,
    paths: ["**/*.ts", "**/*.tsx"],
    readers: codeReaders,
  },
  {
    kind: "rule",
    name: "code-style",
    category: "coding-style",
    paths: ["**/*.ts"],
    readers: codeReaders,
  },
  {
    kind: "rule",
    name: "prefer-toolkit",
    category: "tools-dependencies",
    paths: ["**/*.ts"],
    readers: codeReaders,
  },
] as const satisfies readonly InstructionEntry[]);

/**
 * Command installing a default agent rule, given its name.
 */
export const addRuleCommand = "pnpm metalbrain agents rules add";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export {
  markdownBlocks,
  rulesDirectory,
} from "#metalbrain/instructions/constants";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export { recordFiles } from "#metalbrain/kinds/constants";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export { statsDirectory } from "#metalbrain/hooks/constants";
