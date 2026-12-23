import { freeze } from "@auaust/toolkit/object";

import { builtInAgents } from "#metalbrain/instructions/builtins/agents/constants";
import type { MetalbrainFacts } from "#metalbrain/facts";
import type { InstructionEntry } from "#metalbrain/instructions/ports";

// @debt metalbrain names engrenage's planning extension; a planning fact in the manifest would free the condition from it
function isPlanning({ fragments }: MetalbrainFacts): boolean {
  return fragments.extensions.has("tools/github/issues/planning");
}

// @debt fixed globs name the languages engrenage tools serve, missing code in another and loading on files outside every environment; the project map's environment paths would select it exactly, which needs facts-based rule paths
const codePaths = freeze([
  "**/*.ts",
  "**/*.tsx",
  "**/*.js",
  "**/*.py",
  "**/*.liquid",
] as const);

export const builtInInstructions = freeze([
  // @debt the section renders through the `@compass` filler only engrenage's host contributes
  {
    kind: "section",
    name: "compass",
    category: "workflow",
    default: true,
  },
  {
    kind: "section",
    name: "definitions",
    category: "workflow",
    default: true,
  },
  {
    kind: "section",
    name: "instruction-maintenance",
    category: "workflow",
    default: true,
  },
  {
    kind: "section",
    name: "writing",
    category: "workflow",
    default: true,
  },
  {
    kind: "section",
    name: "precedence",
    category: "workflow",
    default: true,
  },
  {
    kind: "section",
    name: "analysis",
    category: "workflow",
    default: true,
  },
  {
    kind: "section",
    name: "decision-protocol",
    category: "workflow",
    default: true,
  },
  {
    kind: "section",
    name: "environment",
    category: "workflow",
    default: true,
  },
  {
    kind: "section",
    name: "shell",
    category: "workflow",
    default: true,
  },
  {
    kind: "section",
    name: "implementation",
    category: "workflow",
    default: true,
  },
  {
    kind: "section",
    name: "backlog",
    category: "workflow",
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
    name: "git",
    category: "workflow",
    default: true,
  },
  {
    kind: "rule",
    name: "github",
    category: "workflow",
    default: true,
    when: isPlanning,
  },
  {
    kind: "rule",
    name: "word-caps",
    category: "workflow",
    default: true,
    paths: [".ai/issues/**", ".ai/backlog/**"],
  },
  {
    kind: "rule",
    name: "issues",
    category: "workflow",
    default: true,
    paths: [".ai/issues/**"],
  },
  {
    kind: "rule",
    name: "issue-drafts",
    category: "workflow",
    default: true,
    paths: [".ai/issues/**"],
    when: isPlanning,
  },
  {
    kind: "rule",
    name: "backlog",
    category: "workflow",
    paths: [".ai/backlog/*.yml"],
  },
  {
    kind: "rule",
    name: "structure",
    category: "coding-style",
    default: true,
    paths: codePaths,
  },
  {
    kind: "rule",
    name: "typescript",
    category: "coding-style",
    default: true,
    paths: ["**/*.ts", "**/*.tsx"],
  },
  {
    kind: "rule",
    name: "code-style",
    category: "coding-style",
    paths: ["**/*.ts"],
  },
  {
    kind: "rule",
    name: "agent-records",
    category: "workflow",
    default: true,
  },
  {
    kind: "rule",
    name: "debt",
    category: "workflow",
    default: true,
    paths: codePaths,
  },
  {
    kind: "rule",
    name: "attribution",
    category: "workflow",
  },
  {
    kind: "rule",
    name: "no-attribution",
    category: "workflow",
  },
  {
    kind: "rule",
    name: "prefer-toolkit",
    category: "tools-dependencies",
    paths: ["**/*.ts"],
  },
  {
    kind: "rule",
    name: "tests",
    category: "coding-style",
    default: true,
    // @debt fixed globs follow the tests environment's default `dirs` and `suffix`, missing a project configuring others; deriving them from the tests config needs facts-based rule paths
    paths: ["tests/**", "**/*.test.*"],
  },
  {
    kind: "skill",
    name: "shape",
    category: "workflow",
    invocation: "explicit",
  },
  {
    kind: "skill",
    name: "gathering",
    category: "workflow",
    invocation: "explicit",
  },
  {
    kind: "skill",
    name: "analysis",
    category: "workflow",
    invocation: "explicit",
  },
  {
    kind: "skill",
    name: "planning",
    category: "workflow",
    when: isPlanning,
  },
  {
    kind: "skill",
    name: "debugging",
    category: "workflow",
    invocation: "explicit",
  },
  {
    kind: "skill",
    name: "implement",
    category: "workflow",
    invocation: "explicit",
  },
  {
    kind: "skill",
    name: "walking",
    category: "workflow",
    invocation: "explicit",
    when: isPlanning,
  },
  {
    kind: "skill",
    name: "consultant",
    category: "workflow",
    invocation: "explicit",
    when: isPlanning,
  },
  {
    kind: "skill",
    name: "merging",
    category: "workflow",
    invocation: "explicit",
    when: isPlanning,
  },
  {
    kind: "skill",
    name: "curation",
    category: "workflow",
  },
  {
    kind: "skill",
    name: "instruction-writing",
    category: "workflow",
  },
  ...builtInAgents,
] as const satisfies readonly InstructionEntry[]);
