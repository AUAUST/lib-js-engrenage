---
paths:
  - .ai/issues/**
---

<!-- @reference @auaust/engrenage/metalbrain/rules/issue-drafts.md -->

# Issue drafts

## Filing

- Before creating an issue, search the target repository's open and closed issues on its concern with `pnpm metalbrain planning issue search`, and extend the one you find.
- An input issue whose fix the current repository owns: write the fix into it, its original report condensed into **Context**.
- The open-issue index, under a skill loading one: the output of `planning issue search`, written to a temporary file outside the repository.

| Finding                                                               | Type                                                                                                                                                             |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A defect, its fix settled or not                                      | `problem`, with its `defect`                                                                                                                                     |
| Positive work the request or the user accepted, that you do not apply | `task`, with its `nature`                                                                                                                                        |
| Positive work worth considering, not accepted yet                     | `idea`, with its `nature`                                                                                                                                        |
| An analysis later work draws on                                       | `resource`, `material` `report`                                                                                                                                  |
| An internal behavior or contract the project keeps track of           | `resource`, `material` `specification`                                                                                                                           |
| Outside documentation the project relies on                           | `resource`, `material` `reference`; where the project enables the `reference` environment, written in its platform's `reference` domain instead, filing no issue |

| Field or part | Set                                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `complexity`  | On `task` and `problem`, by the planning sheet's option descriptions: it sets dispatch effort, never size (§Size)         |
| `priority`    | Only for work due before or after normal work                                                                             |
| Labels        | The target repository's labels whose description fits                                                                     |
| Title         | Its subject, without prefix, in sentence case without trailing punctuation; a `task` or `problem` title states its result |

## Repository

- File each issue in the repository owning the code it changes, a `resource` in the one acting on it; a registered repository (planning sheet › Repositories) needs no confirmation under Environment. Filed outside your repository: the new issue names where you found the finding, and the issue or draft leading to it links to it.
- Owner not registered, or the current repository without a GitHub remote: a backlog entry naming the owner instead.
- **Drafting for another repository**, an external write: the symptoms you see, their reproduction and the outcome you need (Precedence and conflicts › External material).

## Bodies

Items are `task` and `problem` issues. Write each issue complete, read with its ancestors, for the agent the first matching row sends it to:

| Shape                                     | Agent                                                                     |
| ----------------------------------------- | ------------------------------------------------------------------------- |
| Item with sub-issues and **Housekeeping** | None: the session dispatching its sub-issues applies it once they land    |
| Other item with sub-issues                | Worker, once every sub-issue is closed                                    |
| `task`, or `problem` with **Fix**         | Worker                                                                    |
| `problem` without **Fix**                 | Debugger: finds the cause and the fix                                     |
| `plan` or `segment`                       | None: its orchestrator checks its **Done when** once its sub-issues close |

An item states its outcome and boundaries, never the procedure: its end state's owners, patterns and structure are outcome; steps, helpers, reuse and internal shapes are procedure. Uncertainty lives only under **Planning**, **Questions** and **Leads**, never in a vague **Done when**, **Fix** or **Housekeeping**: a suspicion taking work to confirm under **Leads**, marked; a question the work needs settled first under **Questions** or **Planning**. Code state the work is about or acts on goes under **Context**; code beside it or supporting it, an implementation direction included, under **Leads**.

Write **Facts**, **Leads** and **Decisions** as numbered entries, or a table where Writing › Structure calls for one, each in its Precedence and conflicts form; a constraint or no-go elsewhere states its premise too. An agreement is no entry: record the decision it bears on. A decision settling a question takes the premise its findings give it, or for an option you did not recommend the user's, never framed as overriding another option. Place each entry and open point in the lowest issue whose tree holds all the work resting on it; an ancestor's hold below it. Cite as a source only what outlives the session, never a report, handoff or scratchpad file: state what it holds.

| Section                    | Holds                                                                                                                                           |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Header line                | Inside a tree only: `<plan sections it builds on>: <gist>`                                                                                      |
| **Compass**                | What the work seeks, why, and what it involves, in sentences; technical features only when a structure is the outcome                           |
| **Facts**, **Leads**       | What the work and its sub-issues' rest on or start from, beyond the ancestors'                                                                  |
| **Decisions**              | The choices and constraints binding the work and its sub-issues' that no ancestor settles; file names or layout only when they are the decision |
| Model sections             | A plan's exact contracts, only for surfaces items share while built concurrently and for user-facing APIs; as tables, trees and diagrams        |
| **Context**                | A segment: what it adds. An item: the problem, its cause, every site sharing it, rabbit holes and no-gos, naming exact paths                    |
| **Prerequisites**          | Only the issues tree order does not imply, each `#<n>: <what this issue needs from it>`, also in `blockedBy`                                    |
| **Provides**               | Only what a Model section of the nearest plan expects from the task, one line each: `<Model heading>: <what it provides>`                       |
| **Fix**                    | Exactly when the cause is identified and its fix decided: that fix                                                                              |
| **Housekeeping**           | Numbered steps left once the sub-issues land: commands to run, and edits stating their file and exact text, outside code and tests              |
| **Done when** of a plan    | The capabilities its **Compass** needs and the structure it settles, placement included; no other implementation                                |
| **Done when** of a segment | What the rest of the plan needs from it, in general terms; never the next item's or the parent's requirement, nor its members' facts            |
| **Done when** of an item   | The observable end state, serving the plan's **Done when** within its **Compass** and **Decisions**                                             |
| **Tests**                  | Optional: only cases **Done when** does not imply, each with its expected result; a regression case states its reproduction                     |
| **Planning**               | Design not finished yet; in a write-up of several ordered changes (issues rule › Applying), the breakdown left to design                        |
| **Questions**              | What investigation could not settle: the findings and the candidate answers                                                                     |

| Text                | Word cap |
| ------------------- | -------- |
| Plan **Compass**    | 110      |
| Issue **Context**   | 120      |
| Issue **Done when** | 110      |

- Other sections: as complete as the item's agent needs, never restating the project's instructions.
- An item changing agent instructions holds, for that change, only what Writing sets: **Done when** the result, **Decisions** each point the user's consent to the change fixes, **Context** the rest; no **Tests** case, no-go or end state naming wording or a location the consent does not fix. Its code and the checks it adds take **Tests** as any item.
- An issue you create or edit taking up a backlog entry's work: update the entry in the same run, under Backlog.

## Owners

Name in an item's **Context** the domain and role owning each capability it adds or moves, never a file, from the root project map and each touched environment's. A capability no `purpose` covers, or needing new structure: unless the plan's **Decisions** place it, record the structure settled (Project structure › A structure change) with its premise in the plan's **Decisions**, when there is one, and in the **Done when** of the issue building it. Work other items build on, new structure included, is its own item before the first one building on it, listed as their prerequisite.

## Size

An item is one agent's worth (Definitions) for its agent, no part left unused until another issue lands, each whole outcome observed by its **Done when**: judge it by outcomes, never by files or words. An item past it is never ready, dispatched or handed off as ready, whatever its `complexity` or thoroughness level.

- **Past one agent's worth**, a thoroughness stop on it showing so included: split what remains into the fewest items, each holding whole outcomes, ordered by dependency, as sub-issues where a tree holds it; never into parts a brief names.
- **One outcome.** Parts delivering it only together stay one item: never split by layer or activity.
- **A broad pass**, one change applied across several domains: split it by reach, namespace or domain, unless the change is atomic, recording why under **Decisions**.
- **Nested split**, into sub-issues: the parent keeps its **Done when**, each sub-issue adding a narrower one. **Parallel split**, into a new sibling: it takes its part from the original, none in both; a part both need is a dependency, ordered as such.
- **Any split.** Each **Tests** case of the original lands in exactly one item, each entry where §Bodies places it; never drop, shorten or defer a part to make an item fit: a part whose design is unsettled goes under **Planning**. A split, merge or reorder keeps the plan's **Compass**, **Decisions** and **Done when**: changing one is a plan decision of its own.

## Drafts

Write and edit issues as local drafts in `.ai/issues/`; every rule on issues applies to them until published.

| File             | Holds                                                                            |
| ---------------- | -------------------------------------------------------------------------------- |
| `<ref>.md`       | The issue as `claim` fetched it, never edited: the base `publish` merges against |
| `<ref>.draft.md` | The manifest as frontmatter, then the body                                       |

| Manifest key   | Holds                                                                                                                             |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `type`         | A type's GitHub name                                                                                                              |
| `labels`       | Label names of the target repository                                                                                              |
| `<field name>` | For each field pinned to the type, under its GitHub name: an option name, or a list for a multi-select field                      |
| `subIssues`    | The children in order; in a `plan`, `{ ref, gist, sections }` entries: what the child delivers and the plan sections it builds on |
| `blockedBy`    | Prerequisites, as references                                                                                                      |
| `state`        | `open`, `completed`, `not planned` or `duplicate`                                                                                 |

- Use only the types, fields, options and labels `.claude/rules/planning-sheet.md` lists, by their GitHub names, reading it before your first draft unless reading a draft loaded it.
- Start by reading `.ai/issues/`, where other sessions draft too: resume only your task's drafts, those the user names and those of the issues you were given; edit, check and publish only those you created, claimed or resumed.
- Read a published issue with `pnpm metalbrain planning issue read`, never from its `<ref>.md`; create one with `planning issue create`, with its parent when it has one; claim one on its first edit with `planning issue claim`, and when its manifest records `claim: existing`, another maintainer is drafting it: report it and keep working.
- Bring an issue whose body predates its type's sections to them when you edit it, migrating no other; fill or remove every section `create` writes, to the §Bodies shape you mean.
- Order children only through their parent's `subIssues`, which `publish` turns into sub-issues, a plan's **Roadmap** and header chains.
- End each round with the drafts it changed and the changes waiting on each question you asked, each such question written under its draft's **Questions**.
- Publish when your skill says, otherwise once work needs the issue on GitHub: before dispatching it, unless the user asked to dispatch it from its draft, and before a handoff; never after each settled point. Run `pnpm metalbrain planning issue check` on the drafts first, then `publish` on every draft due in one call, and put the diffs it prints in your next message or report. Dispatched and refused publishing: name the checked drafts in your report for your dispatcher to publish.

<!-- @end -->
