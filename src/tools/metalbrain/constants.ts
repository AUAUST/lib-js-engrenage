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
import type { InstructionEntry } from "@auaust/metalbrain/instructions";

import type { PackageSource } from "#nexus/extensions";
import type { File, Globs } from "#types";

/**
 * Command applying a changed option to the project's instruction files.
 */
export const syncCommand = "engrenage sync";

/**
 * File holding the instructions every agent reads first.
 */
export const agentsFile = "AGENTS.md" satisfies File;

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
  agentsFile,
  ".claude/rules/**/*.md",
  ".claude/skills/*/*.md",
  ".claude/agents/*.md",
  ".claude/shared/*.md",
] as const) satisfies Globs;

/**
 * Where a listed package states its entries for the `agents.instructions` slot.
 */
export const agentsPackageSource = freeze({
  path: "agents",
  key: "instructions",
  flags: ["shipsOthers"],
} as const) satisfies PackageSource;

const readNeed = picklist(["always", "sessions", "condition"]);

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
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
  readings: optional(record(string(), readNeed)),
  readers: optional(record(string(), readNeed)),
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
  "skills/reviewing": "always",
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
