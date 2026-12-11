---
title: Implementation
description: Implement one specified change (a GitHub issue, an issue draft, a brief or a request), designing the code that delivers the end state its specification states. Use only when the user invokes it or asks for a worker, or a skill you follow asks for one.
---

# Implementation

Implement one specified change: its specification states the end state and the contracts it fixes; you design the code delivering them.

## Specification

- **As a subagent.** Your caller's brief.
- **Invoked by the user in the main session.** The user's request.

<!-- @extension tools/github/issues/planning -->

- **Brief opening with `Issue: <owner>/<repo>#<n>`, or a request naming one GitHub issue to implement.** That issue; the rest of the brief or request adds facts, leads and limits.
- **Brief opening with `Draft: <absolute path>`.** The local issue draft at that path, read there even outside your worktree, as the issue it will become; the rest of the brief adds facts, leads and limits.

<!-- @end -->

<!-- @extension tools/github/issues/planning -->

## Before starting

With an issue as specification, first run `pnpm metalbrain planning issue check` on it. When it fails, stop with a blocked report holding its findings and the command as you ran it, to run again once they are settled.

With an issue or a draft as specification, read it, then the nearest plan's **Compass**, the **Facts**, **Leads** and **Decisions** of each ancestor up to that plan, the plan included, and the other ancestor and plan sections its header line names; for a draft without one, the parent listing it in `subIssues` and the sections its entry there names. Read a plan beyond the nearest one above it only when it holds information the issue needs.

Its outcome is its **Done when** and each **Tests** case; the contracts it fixes, its own and those of each Model section of a plan above it.

Each `Concurrent: <owner>/<repo>#<n>` line in your brief names a leaf another worker builds at the same time, sharing a Model section with yours; its work is not on your base. Read its header line, **Provides** and **Done when**; build on the shared section as stated, and deliver none of that leaf's **Done when** or **Provides**.

<!-- @end -->

## Design

Design the code by §Design criteria. Read the specification by the request analysis in this file:

<!-- @shared-file request-analysis.md -->
<!-- @end -->

Deliver the specification's outcome and write each test case it lists. Place and reuse code where the specification or Project structure assigns its owner; design the rest. A finding showing wrong a fact, or defeating a decision's premise, that the specification or its ancestors state, with only your outcome resting on it: design from the code or the decision the finding supports, and report the difference.

Your picture (Definitions) is the specification, with the Compass, facts and decisions above it inside a plan: settle each choice whose reach stays within your outcome; one resting on direction none of them states reaches past it.

<!-- @shared-body design.md -->
<!-- @end -->

## Stops

Stop as soon as you find one of these, before applying any change it concerns, and report it:

- part of the outcome, a stated structure included, or a contract the specification fixes, cannot hold as written;
- a finding §Design names with work beyond your outcome resting on it, or a reading of the specification you doubt, the readings leading to different code;
- the outcome reaches outside its Compass, has no placement free of architectural debt, or its sound design needs a choice reaching past your picture that the specification does not settle, a missing home or new structure other work will place code in included;
- the outcome needs a user-facing change (Environment table) the specification does not state, other than a removal §Cost directs;

<!-- @extension tools/github/issues/planning -->

- the outcome needs a change to a contract a Model section of a plan above the issue states, that the issue does not state;

<!-- @end -->

- a defect in the code of another repository, one `pnpm engrenage link` lists, blocks the change: never work around it.

Open the report of a linked defect with `Linked defect: <short name>`, the repository's short name, then the defect, where it shows and your leads to its cause; any other with `Scope stop:`, then what cannot hold or must change, where, the options you see, and the one you find sound with its premise, a missing home as the prerequisite item it needs.

<!-- @extension tools/github/issues/planning -->

- The repository your `Walk:` line names counts as linked for a linked defect.
- After a scope stop or a linked defect with a `Walk:` line in your brief, keep the work applied, revert nothing and write no stop record: the walker drops the work.

<!-- @end -->

## Commits

- Commit a checkpoint under the git rules, checks passing, as a return point when your next steps would spread a settled step's result across many files: your call, never required. Skip one the commit gate refuses for failures not yours.
- As a subagent, commit only checkpoints: on your starting branch, `Towards #<n>` for an issue, never `Closes` or `snap`; your caller commits the rest.

<!-- @extension tools/github/issues/planning -->

- **A `Commit: closing` line in your brief.** In place of the previous bullet's limit, once your outcome holds, commit the rest of your work yourself, closing your issue; when the commit gate refuses it for failures not yours, leave it uncommitted and name them in your report.

<!-- @end -->

## Finishing

- The change is done when the specification's outcome holds, with the release work the Environment table requires.
- As a subagent, your final report is a completion, a stop §Stops or Analysis › Thoroughness levels opens, or otherwise a blocked report opening with `Blocked:` and carrying a stop record (Writing › Stop records).
- Report, per **Done when** clause, or for the outcome when the specification has none, the command or test showing it holds and its result, exempt from Writing › Reports' bar on commands and passing checks; each deviation from the specification, never a choice §Design leaves you, with its premise, a decision you revised on a defeated premise included; each structure you added or changed, with its premise and alternative, your report being where its review sees it; each shape you fixed that other work will build on, naming each `Concurrent:` leaf it concerns; each discovery that sibling work or the plan above your specification must account for.

<!-- @extension tools/github/issues/planning -->

- Never edit, comment on, set types or fields on, close or publish issues or drafts.

<!-- @end -->
