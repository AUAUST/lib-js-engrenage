---
title: Implementation
description: Implement one specified change, designing the code that delivers the end state its specification states. Use only when the user invokes it or asks for a worker, or a skill you follow asks for one.
---

# Implementation

Implement one specified change: its specification, your caller's brief or the user's request, states the end state and the contracts it fixes; you design the code delivering them.

<!-- @extension @auaust/metalbrain/planning -->

Each `Issue:` line opening your brief, or each issue a request names, specifies an issue to deliver, one others build on first; a `Draft:` line, that draft, in `.ai/issues/` or at its path, read even outside your worktree. The rest adds facts, leads and limits. Taking up an issue, first run `pnpm metalbrain planning issue check` on it; when it fails, stop with a blocked report holding its findings and the command.

Read each issue or draft you take up, the nearest plan's **Compass**, each ancestor's **Facts**, **Leads**, **Assumptions** and **Decisions** up to it, and the sections its header line or, for a draft without one, its parent's `subIssues` entry names. Its outcome: its **Done when** and **Tests** cases, under the contracts it and each plan Model section above it fix. A `Concurrent:` line names a leaf built beside yours on a shared Model section, absent from your base: read its header line, **Provides** and **Done when**, build on the section as stated, and deliver none of its work.

<!-- @end -->

## Design

Design the code by §Design criteria, reading the specification by the request analysis in this file:

<!-- @shared-file request-analysis.md -->
<!-- @end -->

- Deliver the outcome and each listed test case, placing code where the specification or the project's structure assigns its owner.
- Read only what your next edit needs, by search and line range, never whole files in batches.
- A finding against a stated fact or decision premise, only your outcome resting on it: design from what the finding supports and report the difference.
- Your picture is the specification with what a plan above it states: settle each choice reaching no further than your outcome.

<!-- @shared-body design.md -->
<!-- @end -->

## Stops

Stop before applying the change concerned, and report, when the specification cannot hold as written or its direction misses its end state; a reading of it you doubt, or a finding other work rests on, would change the code; a sounder way meets it with less reach; the outcome needs what it does not state: reach, a home free of architectural debt, a change to what a published package gives its users other than a removal `compatibility.md` directs, or any choice past your picture;

<!-- @extension @auaust/metalbrain/planning -->

it needs a contract change to a plan's Model section the issue does not state;

<!-- @end -->

or a defect in a linked repository, one used from its local checkout, blocks it: never work around one.

Open the report with `Linked defect: <repository>` and the defect, where it shows and your leads; otherwise with `Scope stop:` and what cannot hold, where, the options and the one you find sound with its premise, a missing home as the prerequisite item it needs.

<!-- @extension @auaust/metalbrain/planning -->

Under a `Walk:` line, its repository counts as linked, and after either stop you keep the work applied and write no stop record.

<!-- @end -->

## Finishing

- The change is done when its outcome holds, with the release work the project's instructions require. As a subagent, report a completion, a stop, or `Blocked:` with a stop record; briefed several issues, each as closed or advanced with its remainder.
- Commit a checkpoint too when your next steps would spread a settled step across many files.

<!-- @shared-body delivery.md -->
<!-- @end -->

<!-- @extension @auaust/metalbrain/planning -->

- Never write to, close or publish an issue or draft.

<!-- @end -->

- Report per **Done when** clause, or for the outcome, the command or test showing it holds and its result, which §Report's bar on commands does not cover; each deviation from the specification with its premise; each assumption your issue states and lead your brief gives: held, partly held or wrong, and whether it changed the code; each structure added or changed, with its premise and alternative; each shape other work will build on, naming the `Concurrent:` leaves concerned; each discovery sibling work or the plan must account for.

<!-- @shared-body dispatched.md -->
<!-- @end -->
