import { freeze } from "@auaust/toolkit/object";

import { isPlanning } from "#metalbrain/instructions/constants";
import type { SkillEntry } from "#metalbrain/instructions/ports";

const codeRules = freeze({
  "rules/structure": "always",
  "rules/debt": "always",
  "rules/typescript": "always",
  "rules/code-style": "always",
  "rules/prefer-toolkit": "always",
} as const);

const issueRules = freeze({
  "rules/issues": "always",
  "rules/issue-drafts": "always",
  "rules/word-caps": "always",
} as const);

const analysisMethod = freeze({
  "shared/analysis": "always",
  "shared/request-analysis": "always",
  "shared/foreign-checkouts": "condition",
} as const);

const designCriteria = freeze({
  "rules/structure": "condition",
  "shared/compatibility": "condition",
} as const);

export const builtInSkills = freeze([
  {
    kind: "skill",
    name: "shape",
    category: "workflow",
    invocation: "explicit",
    readings: {
      ...analysisMethod,
      ...designCriteria,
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
      ...designCriteria,
      "skills/analysis/main-session": "sessions",
      "shared/dispatching": "condition",
      "rules/issues": "condition",
    },
  },
  {
    kind: "skill",
    name: "planning",
    category: "workflow",
    when: isPlanning,
    readings: {
      ...analysisMethod,
      ...designCriteria,
      ...issueRules,
      "shared/issue-tree": "always",
      "skills/planning/main-session": "sessions",
      "shared/dispatching": "sessions",
      "shared/architecture-review": "condition",
    },
  },
  {
    kind: "skill",
    name: "debugging",
    category: "workflow",
    invocation: "explicit",
    readings: {
      ...analysisMethod,
      ...designCriteria,
      ...codeRules,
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
      ...designCriteria,
      ...codeRules,
      "shared/request-analysis": "always",
      "shared/foreign-checkouts": "condition",
    },
  },
  {
    kind: "skill",
    name: "walking",
    category: "workflow",
    invocation: "explicit",
    when: isPlanning,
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
    when: isPlanning,
    readings: {
      ...analysisMethod,
      ...designCriteria,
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
    when: isPlanning,
    readings: {
      ...designCriteria,
      ...codeRules,
      "shared/review": "always",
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
