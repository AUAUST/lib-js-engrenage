import { freeze } from "@auaust/toolkit/object";

import type { InstructionEntry } from "#metalbrain/instructions";

/**
 * Name of the generated planning sheet rule and of the filler rendering it.
 */
export const planningSheetRule = "planning-sheet";

const agentTools = freeze([
  "Bash",
  "Read",
  "Edit",
  "Write",
  "Skill",
  "ToolSearch",
] as const);

const analysisMethod = freeze({
  "shared/analysis": "always",
  "shared/request-analysis": "always",
  "shared/foreign-checkouts": "condition",
} as const);

/**
 * The instruction entries of planning, which its host contributes to the
 * instruction registry, inactive while the project does not plan.
 */
export const planningInstructions = freeze([
  {
    kind: "rule",
    name: "github",
    category: "workflow",
    default: true,
  },
  {
    kind: "rule",
    name: "issue-drafts",
    category: "workflow",
    default: true,
    paths: [".ai/issues/**"],
  },
  {
    kind: "skill",
    name: "planning",
    category: "workflow",
    readings: {
      ...analysisMethod,
      "shared/compatibility": "condition",
      "rules/issues": "always",
      "rules/issue-drafts": "always",
      "rules/word-caps": "always",
      "shared/issue-tree": "always",
      "skills/planning/main-session": "sessions",
      "shared/dispatching": "sessions",
      "shared/architecture-review": "condition",
    },
  },
  {
    kind: "skill",
    name: "walking",
    category: "workflow",
    invocation: "explicit",
    readings: {
      "shared/dispatching": "always",
      "shared/worktree-dispatch": "always",
      "skills/walking/stops": "always",
      "skills/walking/autonomous": "condition",
      "skills/walking/cross-repository": "condition",
      "shared/foreign-checkouts": "condition",
      "shared/housekeeping": "condition",
    },
  },
  {
    kind: "skill",
    name: "consultant",
    category: "workflow",
    invocation: "explicit",
    readings: {
      ...analysisMethod,
      "shared/compatibility": "condition",
      "rules/issues": "condition",
      "shared/issue-tree": "condition",
      "shared/architecture-review": "condition",
    },
  },
  {
    kind: "skill",
    name: "merging",
    category: "workflow",
    invocation: "explicit",
    readings: {
      "shared/compatibility": "condition",
      "rules/debt": "always",
      "shared/review": "always",
    },
  },
  {
    kind: "agent",
    name: "planner",
    category: "workflow",
    body: "skills/planning",
    description: "Planner subagent, never for direct requests. A planning session starts one to deepen the items tied to Model-section contracts.",
    effort: "medium",
    thoroughness: "standard",
    runtimes: {
      claude: {
        model: "opus",
        tools: agentTools,
      },
    },
  },
  {
    kind: "agent",
    name: "consultant",
    category: "workflow",
    body: "skills/consultant",
    description: "Consultant subagent, never for direct requests. The walker starts it on first need and resumes it to settle what the walk raises against the plan and edit the issues it changes.",
    effort: "medium",
    thoroughness: "standard",
    ceiling: 100_000,
    runtimes: {
      claude: {
        model: "opus",
        tools: agentTools,
      },
    },
  },
  {
    kind: "agent",
    name: "merger",
    category: "workflow",
    body: "skills/merging",
    description: "Merger that reviews the files a commit range changed, as they stand at its dispatch base, starting from the full gate, fixes its findings and shortens that code, editing only those files, the helpers it extracts from them and the `utils` modules holding them. Dispatch it only when a skill you follow or the user asks for a merger; otherwise do the work yourself.",
    effort: "medium",
    thoroughness: "standard",
    ceiling: 100_000,
    gate: true,
    runtimes: {
      claude: {
        model: "opus",
        tools: agentTools,
      },
    },
  },
] as const satisfies readonly InstructionEntry[]);

export { issueDraftsDirectory } from "#metalbrain/planning/issues/reads/constants";
