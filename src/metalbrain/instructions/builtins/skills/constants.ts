import { freeze } from "@auaust/toolkit/object";

import type { SkillEntry } from "#metalbrain/instructions/ports";

const analysisMethod = freeze({
  "shared/analysis": "always",
  "shared/request-analysis": "always",
  "shared/foreign-checkouts": "condition",
} as const);

export const builtInSkills = freeze([
  {
    kind: "skill",
    name: "shape",
    category: "workflow",
    invocation: "explicit",
    readings: {
      ...analysisMethod,
      "shared/compatibility": "condition",
      "rules/issues": "condition",
      "shared/architecture-review": "condition",
      "shared/dispatching": "condition",
      "shared/housekeeping": "condition",
      "shared/review": "condition",
      "shared/worktree-dispatch": "condition",
      "skills/shape/drafting": "condition",
      "skills/shape/planning": "condition",
      "skills/shape/walk-review": "condition",
    },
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
    readings: {
      ...analysisMethod,
      "shared/compatibility": "condition",
      "skills/analysis/main-session": "sessions",
      "shared/dispatching": "condition",
      "rules/issues": "condition",
    },
  },
  {
    kind: "skill",
    name: "debugging",
    category: "workflow",
    invocation: "explicit",
    readings: {
      ...analysisMethod,
      "shared/compatibility": "condition",
      "rules/debt": "always",
      "rules/issues": "always",
      "skills/debugging/main-session": "sessions",
      "shared/dispatching": "condition",
      "rules/issue-drafts": "condition",
    },
  },
  {
    kind: "skill",
    name: "implement",
    category: "workflow",
    invocation: "explicit",
    readings: {
      "shared/compatibility": "condition",
      "rules/debt": "always",
      "shared/request-analysis": "always",
      "shared/foreign-checkouts": "condition",
    },
  },
  {
    kind: "skill",
    name: "curation",
    category: "workflow",
    readings: {
      "rules/issues": "always",
      "shared/dispatching": "always",
      "rules/issue-drafts": "condition",
    },
  },
  {
    kind: "skill",
    name: "instruction-writing",
    category: "workflow",
    readings: {
      ...analysisMethod,
      "skills/instruction-writing/drafting": "always",
      "skills/instruction-writing/model-facts": "always",
      "skills/instruction-writing/audit": "condition",
    },
  },
] as const satisfies readonly SkillEntry[]);
