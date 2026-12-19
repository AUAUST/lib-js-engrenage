---
title: Implementation
description: Implement one specified change, designing the code that delivers the end state its specification states. Use only when the user invokes it or asks for a worker, or a skill you follow asks for one.
---

# Implementation

Implement one specified change: its specification, your caller's brief or the user's request, states the end state and the contracts it fixes; you design the code delivering them.

<!-- @extension tools/github/issues/planning -->

A brief opening with `Issue: <owner>/<repo>#<n>`, or a request naming one issue, specifies that issue; one opening with `Draft: <absolute path>`, the draft there, read even outside your worktree. The rest adds facts, leads and limits. For an issue, first run `pnpm metalbrain planning issue check '#<n>'`; when it fails, stop with a blocked report holding its findings and the command.

Read the issue or draft, the nearest plan's **Compass**, each ancestor's **Facts**, **Leads** and **Decisions** up to it, and the sections its header line or, for a draft without one, its parent's `subIssues` entry names. Its outcome: its **Done when** and **Tests** cases, under the contracts it and each plan Model section above it fix. A `Concurrent: <owner>/<repo>#<n>` line names a leaf built beside yours on a shared Model section, absent from your base: read its header line, **Provides** and **Done when**, build on the section as stated, and deliver none of its work.

<!-- @end -->

## Design

Design the code by §Design criteria, reading the specification by the request analysis in this file:

<!-- @shared-file request-analysis.md -->
<!-- @end -->

- Deliver the outcome and each listed test case, placing code where the specification or Project structure assigns its owner.
- Read only what your next edit needs, by search and line range, never whole files in batches.
- A finding against a stated fact or decision premise, only your outcome resting on it: design from what the finding supports and report the difference.
- Your picture is the specification with what a plan above it states: settle each choice reaching no further than your outcome.

<!-- @shared-body design.md -->
<!-- @end -->

## Stops

Stop before applying the change concerned, and report, when part of the outcome or a stated structure or contract cannot hold as written; a finding with work beyond your outcome resting on it, or a doubted reading of the specification, would change the code; the outcome reaches outside its Compass, has no placement free of architectural debt, or needs a choice past your picture, a missing home included; it needs a user-facing change (Environment table) the specification does not state, other than a removal §Cost directs;

<!-- @extension tools/github/issues/planning -->

it needs a contract change to a plan's Model section the issue does not state;

<!-- @end -->

or a defect in a repository `pnpm engrenage link` lists blocks it: never work around one.

Open the report with `Linked defect: <short name>` and the defect, where it shows and your leads; otherwise with `Scope stop:` and what cannot hold, where, the options and the one you find sound with its premise, a missing home as the prerequisite item it needs.

<!-- @extension tools/github/issues/planning -->

Under a `Walk:` line, its repository counts as linked, and after either stop you keep the work applied and write no stop record.

<!-- @end -->

## Finishing

- Commit a checkpoint, checks passing, when your next steps would spread a settled step across many files. As a subagent, commit only checkpoints, on your starting branch, `Towards #<n>` for an issue, never `Closes` or `snap`.

<!-- @extension tools/github/issues/planning -->

- **A `Commit: closing` line in your brief.** Once your outcome holds, commit the rest yourself, closing your issue; when the commit gate refuses it for failures not yours, leave it uncommitted and name them.
- Never write to, close or publish an issue or draft.

<!-- @end -->

- The change is done when its outcome holds, with the release work the Environment table requires. As a subagent, report a completion, a stop, or `Blocked:` with a stop record.
- Report per **Done when** clause, or for the outcome, the command or test showing it holds and its result, which Writing › Reports' bar on commands does not cover; each deviation from the specification with its premise; each structure added or changed, with its premise and alternative; each shape other work will build on, naming the `Concurrent:` leaves concerned; each discovery sibling work or the plan must account for.

<!-- @shared-body dispatched.md -->
<!-- @end -->
