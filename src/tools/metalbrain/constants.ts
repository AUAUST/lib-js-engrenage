import { array, function_, looseObject, optional, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze } from "@auaust/toolkit/object";

import { wordCapsFileName } from "#metalbrain/instructions/constants";
import { metalbrainStateDirectory } from "#metalbrain/workspace/constants";
import type { InstructionEntry } from "#metalbrain/instructions";
import type { File, Globs } from "#types";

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
 * Command applying a changed option to the project's instruction files.
 */
export const syncCommand = "engrenage sync";

/**
 * The agents engrenage recognises by itself, each with the shell variable set
 * in the commands it runs.
 */
export const recognisedAgents = freeze([
  {
    name: "claude",
    variables: { shell: "CLAUDECODE" },
  },
] as const);

/**
 * The agent instruction files of a project stating none.
 */
export const defaultInstructionFiles = freeze([
  "AGENTS.md",
  ".claude/rules/**/*.md",
  ".claude/skills/*/*.md",
  ".claude/agents/*.md",
  ".claude/shared/*.md",
] as const) satisfies Globs;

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
 * Shape of each entry contributed to the `agents.fillers`, `agents.rules` and
 * `agents.stopChecks` slots: a named loader.
 */
export const agentLoaderEntry: StandardSchemaV1 = looseObject({
  name: string(),
  load: function_(),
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

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export {
  markdownBlocks,
  rulesDirectory,
} from "#metalbrain/instructions/constants";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export { recordFiles } from "#metalbrain/kinds/constants";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export { statsDirectory } from "#metalbrain/hooks/constants";

// @debt re-exported only so the extension may import it under roles/extension/extension-imports
export {
  agentsPackageSource,
  instructionEntry,
} from "#metalbrain/instructions/constants";
