import { custom, object, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze, isFunction } from "@auaust/toolkit";
import type {
  InstructionContribution,
  InstructionDefinition,
  SiteContribution,
} from "@auaust/metalbrain/instructions";
import type { SlotDeclaration } from "@auaust/nexus/extensions";

import { instructionVersion, siteVersion } from "#constants";
import type { LogContribution, StopCheck } from "#tools/metalbrain/types";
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
    shellVariable: "CLAUDECODE",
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
 * The `agents.instructions` slot of a project without metalbrain's package, which
 * holds instructions and reads none.
 */
export const unreadInstructionSlot = freeze({
  nameScope: "kind",
  version: instructionVersion,
} as const) satisfies SlotDeclaration<InstructionContribution>;

/**
 * The `agents.sites` slot of a project whose metalbrain declares none or is
 * absent, which holds engrenage's own sites and reads none.
 */
export const unreadSiteSlot = freeze({
  nameScope: "package",
  version: siteVersion,
} as const) satisfies SlotDeclaration<SiteContribution>;

/**
 * The `agents.logs` slot of a project whose metalbrain declares none or is
 * absent, which reads none.
 */
export const unreadLogSlot = freeze({
  version: "1.0",
} as const) satisfies SlotDeclaration<LogContribution>;

/**
 * Shape of each entry contributed to the `agents.stopChecks` slot.
 */
export const stopCheckEntry: StandardSchemaV1<unknown, StopCheck> = object({
  name: string(),
  load: custom<StopCheck["load"]>(isFunction, "Expected a load function"),
});

const codeReaders = freeze({
  "skills/debugging": "always",
  "skills/implement": "always",
  "skills/reviewing": "always",
} as const);

/**
 * The instruction entries on engrenage's tools and AUAUST's code conventions.
 */
export const engrenageInstructions = freeze({
  version: instructionVersion,
  entries: [
    {
      kind: "section",
      name: "environment",
      title: "Environment",
      description: "Run the project's tools.",
      body: { text: "sections/environment" },
      category: "workflow",
      default: true,
    },
    {
      kind: "section",
      name: "auaust-libraries",
      title: "AUAUST libraries",
      description: "Reuse shared AUAUST tooling.",
      body: { text: "sections/auaust-libraries" },
      category: "tools-dependencies",
      default: true,
    },
    {
      kind: "section",
      name: "verification",
      title: "Verification",
      description: "Verify and report changes.",
      body: { text: "sections/verification" },
      category: "workflow",
      default: true,
    },
    {
      kind: "rule",
      name: "typescript",
      title: "TypeScript",
      description: "Write and validate TypeScript code.",
      body: { text: "rules/typescript" },
      category: "coding-style",
      default: true,
      paths: ["**/*.ts", "**/*.tsx"],
      readers: codeReaders,
    },
    {
      kind: "rule",
      name: "code-style",
      title: "Code style",
      description: "Follow TypeScript code conventions.",
      body: { text: "rules/code-style" },
      category: "coding-style",
      paths: ["**/*.ts"],
      readers: codeReaders,
    },
    {
      kind: "rule",
      name: "prefer-toolkit",
      title: "Toolkit",
      description: "Reuse toolkit helpers.",
      body: { text: "rules/prefer-toolkit" },
      category: "tools-dependencies",
      paths: ["**/*.ts"],
      readers: codeReaders,
    },
  ],
} as const satisfies {
  readonly version: string;
  readonly entries: readonly InstructionDefinition[];
});
