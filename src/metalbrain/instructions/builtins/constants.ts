import { freeze } from "@auaust/toolkit/object";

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

const agentTools = freeze([
  "Bash",
  "Read",
  "Edit",
  "Write",
  "Skill",
  "ToolSearch",
] as const);

const researchTools = freeze([...agentTools, "WebSearch", "WebFetch"] as const);

const dispatchTool = "Agent";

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
    agent: {
      name: "gatherer",
      description: "Gatherer that locates strings and files and runs searches scoped to some domains or files, read-only, reporting the facts found. Dispatch it unasked for reading wider than what you will edit, wherever its run costs less than that reading in your own context.",
      model: "sonnet",
      effort: "low",
      thoroughness: "scoped",
      tools: ["Read", "Bash", "Edit", "Write", "Grep", "Glob"],
    },
  },
  {
    kind: "skill",
    name: "analysis",
    category: "workflow",
    invocation: "explicit",
    agent: {
      name: "analyser",
      description: "Analyser that examines any material for contradictions, gaps, costs and dependencies, works out the ideal solution and reach when the subject is a change, and delivers the outcome the request implies, in the shape it needs, suggesting or asking for one when the request leaves it open. Dispatch it unasked for an investigation or design question your next step does not wait on, wherever its run costs less than the work in your own context; at high effort only when the user asks for it.",
      model: "opus",
      effort: "medium",
      thoroughness: "scoped",
      tools: [...researchTools, dispatchTool],
    },
  },
  {
    kind: "skill",
    name: "planning",
    category: "workflow",
    when: isPlanning,
    agent: {
      name: "planner",
      description: "Planner subagent, never for direct requests. A planning session starts one to deepen an item tied to a Model-section contract.",
      model: "opus",
      effort: "medium",
      thoroughness: "standard",
      tools: agentTools,
    },
  },
  {
    kind: "skill",
    name: "debugging",
    category: "workflow",
    invocation: "explicit",
    agent: {
      name: "debugger",
      description: "Debugger that investigates a bug, issue, backlog entry, debt marker or reported failure, fixes it at its root when the fix is contained, and otherwise writes the fix up as an issue or backlog entry. Dispatch it unasked for a failure to investigate apart from your work, wherever its run costs less than the investigation in your own context.",
      model: "opus",
      effort: "medium",
      thoroughness: "standard",
      efforts: { trivial: "low", complex: "high" },
      gate: true,
      tools: [...agentTools, dispatchTool],
    },
  },
  {
    kind: "skill",
    name: "implement",
    category: "workflow",
    invocation: "explicit",
    agent: {
      name: "worker",
      description: "Worker that implements one specified change (an issue, a draft, a brief or a request), designing the code that delivers its end state, and stops to report when its specification cannot hold as written or its work reaches past what the specification settles. Dispatch it only when a skill you follow or the user asks for a worker; otherwise do the work yourself.",
      model: "opus",
      effort: "medium",
      thoroughness: "standard",
      gate: true,
      tools: agentTools,
    },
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
    agent: {
      name: "consultant",
      description: "Consultant subagent, never for direct requests. The walker starts it on first need and resumes it to settle what the walk raises against the plan and edit the issues it changes.",
      model: "opus",
      effort: "medium",
      thoroughness: "standard",
      ceiling: 100_000,
      tools: agentTools,
    },
  },
  {
    kind: "skill",
    name: "merging",
    category: "workflow",
    invocation: "explicit",
    when: isPlanning,
    agent: {
      name: "merger",
      description: "Merger that reviews the files a commit range changed, as they stand at its dispatch base, starting from the full gate, fixes its findings and shortens that code, editing only those files, the helpers it extracts from them and the `utils` modules holding them. Dispatch it only when a skill you follow or the user asks for a merger; otherwise do the work yourself.",
      model: "opus",
      effort: "medium",
      thoroughness: "standard",
      ceiling: 100_000,
      gate: true,
      tools: agentTools,
    },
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
    agent: {
      name: "writer",
      description: "Writer that reads a request about agent instructions as a symptom, derives the behavior it implies, and generalises, merges and cuts the instructions until every agent reading them behaves so in the fewest words; under a read-only brief, it audits instructions without fixing. Dispatch it once, at your work's end, for every change to agent instructions gathered by then, each stated as the end state the user consented to, never as files or wording, and read-only to audit instructions; never write those instructions yourself.",
      model: "opus",
      effort: "medium",
      thoroughness: "standard",
      efforts: { trivial: "low", complex: "high" },
      tools: [...researchTools, dispatchTool],
    },
  },
] as const satisfies readonly InstructionEntry[]);
