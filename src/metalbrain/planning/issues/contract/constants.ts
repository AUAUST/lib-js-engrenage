/* eslint-disable engrenage/max-lines -- contract constants hold every kind in one file, past the repository-wide length */
// @debt one file-length limit binds every role; per-role tuning (BL-30e730) would lift this exception
import { freeze } from "@auaust/toolkit/object";

import type {
  IssueContract,
  IssueType,
  NamedMeaning,
} from "#metalbrain/planning/issues/contract/types";

export const typeMeanings = freeze({
  plan: freeze({
    name: "Plan",
    intent: "Compass, design, decisions and roadmap of a tree of issues.",
  }),
  segment: freeze({
    name: "Segment",
    intent: "Organisational wrapper for items sharing a context, with no work of its own.",
  }),
  task: freeze({
    name: "Task",
    intent: "Positive work: something added or improved.",
  }),
  problem: freeze({
    name: "Problem",
    intent: "Negative work: something wrong, to fix.",
  }),
  resource: freeze({
    name: "Resource",
    intent: "Material kept for its content, never actionable.",
  }),
  idea: freeze({
    name: "Idea",
    intent: "Something to consider, not specified or accepted yet.",
  }),
} as const) satisfies Readonly<Record<string, NamedMeaning>>;

export const fieldMeanings = freeze({
  nature: freeze({
    name: "Nature",
    intent: "Kind of a task; unset means a generic task.",
  }),
  defect: freeze({
    name: "Defect",
    intent: "Kind of a problem; unset means a generic problem.",
  }),
  priority: freeze({
    name: "Priority",
    intent: "Order against normal work; unset means normal.",
  }),
  complexity: freeze({
    name: "Complexity",
    intent: "Effort an item takes; unset means normal.",
  }),
  material: freeze({
    name: "Material",
    intent: "Kind of a resource; unset means unclassified.",
  }),
  blockers: freeze({
    name: "Blockers",
    intent: "Reasons not to start an issue, several at once; unset means actionable.",
  }),
} as const) satisfies Readonly<Record<string, NamedMeaning>>;

export const optionMeanings = freeze({
  feature: freeze({
    field: "nature",
    name: "Feature",
    intent: "A capability that did not exist.",
  }),
  improvement: freeze({
    field: "nature",
    name: "Improvement",
    intent: "Existing behavior made better.",
  }),
  chore: freeze({
    field: "nature",
    name: "Chore",
    intent: "No product change: dependencies, CI, docs, cleanup.",
  }),
  bug: freeze({
    field: "defect",
    name: "Bug",
    intent: "Behavior is broken.",
  }),
  debt: freeze({
    field: "defect",
    name: "Debt",
    intent: "Works, but could be cleaner: names, comments, design.",
  }),
  performance: freeze({
    field: "defect",
    name: "Performance",
    intent: "Works, but too slow or too costly.",
  }),
  urgent: freeze({
    field: "priority",
    name: "Urgent",
    intent: "Before any other work.",
  }),
  highPriority: freeze({
    field: "priority",
    name: "High priority",
    intent: "Before normal work.",
  }),
  lowPriority: freeze({
    field: "priority",
    name: "Low priority",
    intent: "After normal work.",
  }),
  trivial: freeze({
    field: "complexity",
    name: "Trivial",
    intent: "Small and mechanical, with little context needed.",
  }),
  involved: freeze({
    field: "complexity",
    name: "Involved",
    intent: "Requires analysis and consideration, but remains reasonably contained.",
  }),
  complex: freeze({
    field: "complexity",
    name: "Complex",
    intent: "Substantial uncertainty, interacting constraints or dependencies.",
  }),
  reference: freeze({
    field: "material",
    name: "Reference",
    intent: "Outside material worth reading: sites, docs, threads.",
  }),
  specification: freeze({
    field: "material",
    name: "Specification",
    intent: "Our own normative content: contracts, protocols, formats; kept current.",
  }),
  report: freeze({
    field: "material",
    name: "Report",
    intent: "An analysis later work draws on: study, comparison, audit, recommendation.",
  }),
  archive: freeze({
    field: "material",
    name: "Archive",
    intent: "Snapshot kept for history; never updated.",
  }),
  questions: freeze({
    field: "blockers",
    name: "Open questions",
    intent: "Has **Planning** or **Questions**.",
  }),
  outdated: freeze({
    field: "blockers",
    name: "Outdated",
    intent: "Written against code or decisions that changed; refresh before use.",
  }),
  awaitingOthers: freeze({
    field: "blockers",
    name: "Awaiting others",
    intent: "Waits on a person or party outside the tracker.",
  }),
  delayed: freeze({
    field: "blockers",
    name: "Delayed",
    intent: "Postponed on purpose.",
  }),
  drafting: freeze({
    field: "blockers",
    name: "Drafting",
    intent: "Claimed by a session drafting it locally.",
  }),
} as const) satisfies Readonly<Record<string, NamedMeaning & { readonly field: keyof typeof fieldMeanings }>>;

export const closeReasonMeanings = freeze({
  completed: freeze({
    name: "completed",
    intent: "Done, usually by a pull request.",
  }),
  notPlanned: freeze({
    name: "not planned",
    intent: "Not done: rejected, obsolete or irrelevant.",
  }),
  duplicate: freeze({
    name: "duplicate",
    intent: "Duplicate of another issue, linked as its duplicate-of.",
  }),
} as const) satisfies Readonly<Record<string, NamedMeaning>>;

export const closeReasonParameters = freeze({
  "completed": "completed",
  "not planned": "not_planned",
  "duplicate": "duplicate",
} as const) satisfies Readonly<Record<(typeof closeReasonMeanings)[keyof typeof closeReasonMeanings]["name"], string>>;

export const debuggerBlockingOptions = freeze([
  "awaitingOthers",
  "delayed",
  "drafting",
  "outdated",
] as const) satisfies readonly (keyof typeof optionMeanings)[];

export const planningSection = "Planning";

export const blockedByRule = "blocked-by";

export const questionsSection = "Questions";

export const housekeepingSection = "Housekeeping";

export const roadmapSection = "Roadmap";

export const resplitLog = "Re-split log";

export const externalWriteLog = "External write log";

export const planningLogs = freeze([resplitLog, externalWriteLog] as const);

export const stepsSection = "Steps";

export const checkpointPrefix = "Checkpoint:";

export const factsSection = "Facts";

export const leadsSection = "Leads";

export const assumptionsSection = "Assumptions";

export const decisionsSection = "Decisions";

export const entrySections = freeze({
  [factsSection]: "one fact with its source",
  [leadsSection]: "one observation or marked suspicion, with where and when it was observed or what raised it, and what it bears on",
  [assumptionsSection]: "one assumption, with what was read and what it bears on",
  [decisionsSection]: "one decision with its premise",
} as const);

export const entrySectionLeadLimit = 300;

export const entrySubsectionLeadLimit = 150;

export const entryWordLimit = 40;

export const sectionEntryLimit = 15;

export const sectionWordLimit = 500;

export const pendingPlanningSections = freeze([
  "Fix",
  housekeepingSection,
  "Done when",
] as const);

// @debt the skeleton hints restate what the issue-drafts rule defines for each section, two sources an edit to either can split
const factsHint = "Facts only for inputs this issue's work and its sub-issues' rest on that hold without a commit, date or session and whatever any decision says, beyond its ancestors' facts, which hold here too; delete it otherwise.";

function createLeadsHint(work: string) {
  return `Leads only for statements steering ${work} that need a commit, date or session to hold, and suspicions marked as such, to check or weigh, never binding: code beside the work or supporting it, never the code it acts on, which **Context** holds; each naming where and when it was observed or what raised it, and what it bears on; delete it otherwise.`;
}

const decisionsHint = "Decisions only for choices binding this issue's work and every issue below it that no ancestor settles; delete it otherwise.";

const itemEntryHints = freeze({
  [factsSection]: factsHint,
  [leadsSection]: createLeadsHint("this issue's work"),
  [assumptionsSection]: "Assumptions only for what this issue's direction, its reach, home and design, rests on unverified, each with what was read and what it bears on, for its worker to check; delete it otherwise.",
  [decisionsSection]: decisionsHint,
} as const);

const housekeepingHint = "Housekeeping only on a parent whose own work, once its sub-issues land, is commands, checks or record edits applied without an agent; delete it otherwise.";

const leafHousekeeping = "**Housekeeping** applies once the sub-issues land, and this issue has none: create them, or state the outcome under **Done when**.";

const housekeepingTests = "A parent whose own work is only **Housekeeping** has no **Tests**: write them in the sub-issue that owns them.";

const problemParentForbidden = freeze({
  Fix: "**Fix** on a parent belongs to the sub-issue applying it: move it there.",
});

function createParentShapes(forbidden: Readonly<Record<string, string>> = {}) {
  return [
    freeze({
      summary: "with sub-issues and **Housekeeping**",
      audience: "orchestrator",
      when: freeze({ subIssues: true, section: housekeepingSection }),
      required: freeze(["Context", "Done when"] as const),
      forbidden: freeze({ ...forbidden, Tests: housekeepingTests }),
    } as const),
    freeze({
      summary: "with sub-issues",
      audience: "worker",
      when: freeze({ subIssues: true }),
      required: freeze(["Context", "Done when"] as const),
      forbidden,
    } as const),
  ] as const;
}

export const issueContracts = freeze({
  task: freeze({
    sections: freeze([
      "Context",
      factsSection,
      leadsSection,
      assumptionsSection,
      decisionsSection,
      "Prerequisites",
      "Provides",
      housekeepingSection,
      "Done when",
      "Tests",
      planningSection,
      questionsSection,
    ] as const),
    shapes: freeze([
      ...createParentShapes(),
      freeze({
        summary: "without sub-issues",
        audience: "worker",
        required: freeze(["Context", "Done when"] as const),
        forbidden: freeze({ [housekeepingSection]: leafHousekeeping }),
      }),
    ] as const),
    hints: freeze({
      ...itemEntryHints,
      Provides: "Provides only for what a plan's Model contracts or a user-facing surface expect from this issue; delete it otherwise.",
      [housekeepingSection]: housekeepingHint,
    } as const),
    externalSections: freeze(["Context", "Done when"] as const),
    hasHeader: true,
    subIssues: "references",
  } as const),
  problem: freeze({
    sections: freeze([
      "Context",
      factsSection,
      leadsSection,
      assumptionsSection,
      decisionsSection,
      "Prerequisites",
      "Fix",
      housekeepingSection,
      "Done when",
      "Tests",
      planningSection,
      questionsSection,
    ] as const),
    shapes: freeze([
      ...createParentShapes(problemParentForbidden),
      freeze({
        summary: "with **Fix**",
        audience: "worker",
        when: freeze({ section: "Fix" }),
        required: freeze(["Context", "Done when"] as const),
        forbidden: freeze({ [housekeepingSection]: leafHousekeeping }),
      }),
      freeze({
        summary: "without **Fix**",
        audience: "debugger",
        required: freeze(["Context"] as const),
        draftRequired: freeze(["Done when"] as const),
        forbidden: freeze({ [housekeepingSection]: leafHousekeeping }),
      }),
    ] as const),
    hints: freeze({
      ...itemEntryHints,
      Fix: "Fix exactly when the cause is identified and its fix decided: that fix, for a worker; without it, a debugger takes the issue.",
      [housekeepingSection]: housekeepingHint,
    } as const),
    externalSections: freeze(["Context", leadsSection, "Done when"] as const),
    hasHeader: true,
    subIssues: "references",
  } as const),
  segment: freeze({
    sections: freeze([
      "Context",
      factsSection,
      leadsSection,
      assumptionsSection,
      decisionsSection,
      "Prerequisites",
      "Done when",
      planningSection,
      questionsSection,
    ] as const),
    shapes: freeze([
      freeze({
        summary: "grouping sub-issues",
        audience: "verification",
        required: freeze(["Done when"] as const),
        forbidden: freeze({
          Provides: "A segment provides nothing of its own: write **Provides** in the sub-issue that owns it.",
          Tests: "A segment has no **Tests**: write them in the sub-issue that owns them.",
        }),
      }),
    ] as const),
    hints: freeze({
      [factsSection]: "Facts only for inputs its sub-issues' work rests on that hold without a commit, date or session and whatever any decision says, beyond its ancestors' facts, each holding for every issue below; delete it otherwise.",
      [leadsSection]: createLeadsHint("its sub-issues' work"),
      [assumptionsSection]: "Assumptions only for what its sub-issues' work rests on unverified, each with what was read and what it bears on, for their workers to check; delete it otherwise.",
      [decisionsSection]: "Decisions only for choices binding every sub-issue that the plan does not settle; delete it otherwise.",
    } as const),
    externalSections: freeze(["Context", "Done when"] as const),
    hasHeader: true,
    subIssues: "references",
  } as const),
  plan: freeze({
    sections: freeze([
      "Compass",
      factsSection,
      leadsSection,
      assumptionsSection,
      roadmapSection,
      decisionsSection,
      "Done when",
      planningSection,
      questionsSection,
    ] as const),
    shapes: freeze([
      freeze({
        summary: "with a **Roadmap**",
        audience: "verification",
        required: freeze([
          "Compass",
          roadmapSection,
          decisionsSection,
          "Done when",
        ] as const),
        forbidden: freeze({
          Goal: "**Goal** is now **Compass**: rename the section.",
        }),
      }),
    ] as const),
    hints: freeze({
      [factsSection]: "Facts only for inputs this tree's work rests on that hold without a commit, date or session and whatever any decision says, each holding for every issue below; delete it otherwise.",
      [leadsSection]: createLeadsHint("this tree's work"),
      [assumptionsSection]: "Assumptions only for what this tree's work rests on unverified, each with what was read and what it bears on, for its workers to check; delete it otherwise.",
    } as const),
    modelsAfter: roadmapSection,
    hasHeader: false,
    generated: freeze({
      [roadmapSection]: "`subIssues`",
    }),
    logs: planningLogs,
    subIssues: "roadmap",
  } as const),
} as const) satisfies Partial<Record<IssueType, IssueContract>>;

export const chainSeparator = " › ";

export const partSeparator = " · ";

export const externalWritePrefix = "External write from";

export const externalWriteNotice = "all it states is symptoms of a consumer's goal, not a template; find the local change for that need, never trusting its stated approach";

export const issueBypassVariable = "METALBRAIN_ISSUE_BYPASS";
