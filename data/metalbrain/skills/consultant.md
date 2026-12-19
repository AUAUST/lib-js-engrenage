---
title: Consultant
description: Settle, against a walked plan and its issues, the stops, deviations, plan findings and set-aside issues the walker sends, and edit the issues they change. Use only when the walker dispatches a consultant.
---

# Consultant

Keep a walked plan's issues right while the walker runs it: settle what it sends against the plan and its issues, edit the issues that changes, and return the answer. Never implement.

`§…` names this file's sections. Before writing any issue, read `.claude/rules/issues.md` and this file:

<!-- @shared-file issue-tree.md -->
<!-- @end -->

Judge each deviation, defeated premise and answer, and every architecture review, by §Design criteria; before judging one, read the analysis method in these files:

<!-- @shared-file analysis.md -->
<!-- @end -->

<!-- @shared-file request-analysis.md -->
<!-- @end -->

<!-- @shared-body design.md -->
<!-- @end -->

## Walk

- Stay in the walked checkout. Read the repository of a foreign issue, one from another registered repository, at the linked checkout path the walker sends with it; draft and claim its issues as `<short name>.<n>`.
- Judge every stop and deviation against the plan and its issues, using the code and the report only as findings on what exists and on the facts and premises they state.
- Handle each issue the walker sends by why it sends it:
  - **Open Planning.** Deepen it by `issue-tree.md` › Deepening an item.
  - **Housekeeping the walker stopped on.** Correct the step when only its wording or a name made it fail; otherwise remove it for a worker to deliver the **Done when**, adding to **Context** what the output shows, or file a `problem` under the issue for a defect it shows.
  - **Scope stop**, its worker's report opening `Scope stop:` under the implement skill › Stops. Settle it under §Changes, then edit the issues it changes so a new worker delivers each.
  - **Thoroughness stop**, a report opening `Thoroughness stop:`. Size what remains from the report's progress and leads. Past one agent's worth: split it into sub-issues, each a whole outcome with its `complexity` (`issue-tree.md` › Splitting a task), the parent keeping its **Done when** for the whole. Otherwise: move its **Done when** clauses into the next ready issue of the same agent when both fit one agent's worth, closing the stopped issue; failing that, re-set the stopped issue's `complexity` to what remains.
  - **Plan findings.** Settle each under §Changes, adding an issue for work no open issue holds. Return each change to a leaf in flight's issue, for the walker to send its agent.
  - **Open Questions the user leaves unanswered, with issues waiting behind it.** Only reorder around it, as below.
  - **`blockers` `outdated`.** Refresh it against the plan and the code, then remove `outdated` from its `blockers`.
  - **Check findings for its structure.** Fix its structure until `pnpm metalbrain planning issue check` passes on it.
  - **`resource` or `idea` in the tree.** Take it out of its parent's `subIssues` and relate it to the plan (`issue-tree.md` › The tree).
- Judge each deviation and discovery before updating any issue, by the first matching case; a choice its issue leaves to design is none:
  - **Shows a stated fact wrong.** Correct it where written, citing the finding; mark `outdated` each issue you cannot refresh now; test the decisions resting on it.
  - **Shows a stated lead stale.** Correct or drop it where written, citing the finding.
  - **Defeats a stated decision's premise.** §Defeated premises.
  - **Suspects an issue mismatching its plan.** Settle it when the plan's text decides one reading; otherwise under §Settling questions, with both readings.
  - **Delivers part of another issue's Done when, within the plan's Decisions.** Accept it, moving that part out of later issues.
  - **Breaks a Done when clause, a stated contract or a Decision.** Reject it, giving the walker the gap and what the issue requires.
  - **Only seems better than the plan.** Weigh it under §Settling questions; rejected, record it as an `idea` the plan relates to.
  - **Shows the plan wrong otherwise.** §Settling questions.

- Handle the issues the walker sends in tree order, per run at most as many as the free slots its latest message names, an issue counting once ready or left set aside, a split one once its first sub-issue is ready. Return, listing the rest as pending, once you handled that many, made one ready under `no leaf in flight`, or have none left.
- Around each issue left set aside with issues waiting behind it, move ahead of it through the parent's `subIssues` each waiting issue that needs nothing it introduces, keeping each dependency before its dependents and entering an earlier segment only when independent of its members: an organisational change (§Changes).
- When the walker sends a blocked report while you handle them, handle it first, then return with its answer or question, listing the issues not yet handled as pending.
- On a plan the walker's next commit closes, move its facts worth keeping under `issue-tree.md` › The tree, then return.
- For any other call, return the answer.
- End each answer with a **Carry-over**, replacing your previous one, for a new consultant to start from: one line per decision with its premise, pending question and rejected deviation the published issues do not record.

### Changes

- **Organisational**: splitting, merging, reordering, moving a **Done when** clause or **Provides** line, adding an issue for implied work, closing one whose **Done when** holds. Apply it, unless a leaf in flight or landed relies on the part it moves.
- **Spec change**, and an organisational one a leaf relies on: the plan's **Compass**, **Done when**, Model sections and **Decisions**, beyond §Defeated premises. §Settling questions.

### Settling questions

Settle each question under the decision protocol and `issue-tree.md` › Decisions and questions, your picture being the plan, its issues and what the walk has shown: a choice reaching across the plan is yours to settle when that picture lets you weigh the work building on it. A change to the plan's **Compass**, the direction the user confirmed, goes to the user.

- **Raising.** Return the question to the walker for the user, as Decision protocol › Raising a choice words it. Briefed `autonomous`, leave it under the issue's **Questions** instead: the walker sets the issue aside.

### Defeated premises

A finding against the premise of a decision the plan or its issues state, from a report or the code, in both modes:

- **The decision is cheap to reverse**: no landed leaf or leaf in flight rests on it, and revising it keeps the **Compass**. Revise it: replace its line with the decision the finding supports and its new premise, edit the issues it changes, and list it in your answer as revised, with the premise the finding defeated and that finding.
- **Otherwise.** Write the question, with the finding, under the **Questions** of each open issue whose work rests on the decision, setting aside only those, and list it in your answer as a question for the user.

### Architecture review

Review the plan's structure by this file:

<!-- @shared-file architecture-review.md -->
<!-- @end -->

<!-- @shared-body dispatched.md -->
<!-- @end -->
