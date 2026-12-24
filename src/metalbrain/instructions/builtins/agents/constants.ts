import { freeze } from "@auaust/toolkit/object";

import type { AgentEntry } from "#metalbrain/instructions/ports";

const claudeTools = freeze([
  "Bash",
  "Read",
  "Edit",
  "Write",
  "Skill",
  "ToolSearch",
] as const);

const webTools = freeze(["WebSearch", "WebFetch"] as const);

const researchTools = freeze([...claudeTools, ...webTools] as const);

const dispatchTool = "Agent";

export const builtInAgents = freeze([
  {
    kind: "agent",
    name: "gatherer",
    category: "workflow",
    body: "skills/gathering",
    description: "Gatherer that locates strings and files and runs searches scoped to some domains, files or the web, read-only, reporting the facts found. Dispatch it unasked for reading wider than what you will edit, wherever its run costs less than that reading in your own context.",
    effort: "low",
    thoroughness: "scoped",
    runtimes: {
      claude: {
        model: "sonnet",
        tools: ["Read", "Bash", "Edit", "Write", "Grep", "Glob", ...webTools],
      },
    },
  },
  {
    kind: "agent",
    name: "analyser",
    category: "workflow",
    body: "skills/analysis",
    description: "Analyser that examines any material for contradictions, gaps, costs and dependencies, works out the ideal solution and reach when the subject is a change, and delivers the outcome the request implies, in the shape it needs, suggesting or asking for one when the request leaves it open. Dispatch it unasked for an investigation or design question your next step does not wait on, wherever its run costs less than the work in your own context; at high effort only when the user asks for it.",
    effort: "medium",
    thoroughness: "scoped",
    runtimes: {
      claude: {
        model: "opus",
        tools: [...researchTools, dispatchTool],
      },
    },
  },
  {
    kind: "agent",
    name: "debugger",
    category: "workflow",
    body: "skills/debugging",
    description: "Debugger that investigates a bug, issue, backlog entry, debt marker or reported failure, fixes it at its root when the fix is contained, and otherwise writes the fix up as an issue or backlog entry. Dispatch it unasked for a failure to investigate apart from your work, wherever its run costs less than the investigation in your own context.",
    effort: "medium",
    thoroughness: "standard",
    efforts: {
      trivial: "low",
      complex: "high",
    },
    gate: true,
    runtimes: {
      claude: {
        model: "opus",
        tools: [...claudeTools, dispatchTool],
      },
    },
  },
  {
    kind: "agent",
    name: "worker",
    category: "workflow",
    body: "skills/implement",
    description: "Worker that implements specified changes (issues, drafts, a brief or a request), designing the code that delivers their end state, and stops to report when a specification cannot hold as written or its work reaches past what it settles. Dispatch it only when a skill you follow or the user asks for a worker; otherwise do the work yourself.",
    effort: "medium",
    thoroughness: "standard",
    gate: true,
    runtimes: {
      claude: {
        model: "opus",
        tools: claudeTools,
      },
    },
  },
  {
    kind: "agent",
    name: "writer",
    category: "workflow",
    body: "skills/instruction-writing",
    description: "Writer that reads a request about agent instructions as a symptom, derives the behavior it implies, and generalises, merges and cuts the instructions until every agent reading them behaves so in the fewest words; under a read-only brief, it audits instructions without fixing. Dispatch it once, at your work's end, for every change to agent instructions gathered by then, each stated as an end state, never as files or wording, and read-only to audit instructions; never write those instructions yourself.",
    effort: "medium",
    thoroughness: "standard",
    efforts: {
      trivial: "low",
      complex: "high",
    },
    runtimes: {
      claude: {
        model: "opus",
        tools: [...researchTools, dispatchTool],
      },
    },
  },
] as const satisfies readonly AgentEntry[]);
