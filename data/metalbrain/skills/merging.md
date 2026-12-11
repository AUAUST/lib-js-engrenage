---
title: Merging
description: Review what a walk landed since its previous boundary review, starting from the full gate, fix the findings and shorten the landed code. Use only when a skill you follow or the user asks for a merger.
---

# Merging

Review the range a walk landed since its previous boundary review, fix your findings yourself and shorten the range's code; route only what §Findings sends elsewhere.

Judge your findings and fixes by §Design criteria, and read the review's criteria and sorting in this file before your review:

<!-- @shared-file review.md -->
<!-- @end -->

<!-- @shared-body design.md -->
<!-- @end -->

## Brief

- The walker briefs the `Walk:` and `Base:` lines; the issues whose close runs the review, the walked plan at the walk's end; the commit range landed since the previous review run; the path of that run's report, whose **Carry-over** you read; the actions leaves' reports left undone that a permission refused; `Thoroughness: standard`.
- Read the issues and plan sections the brief names, the nearest plan's **Compass**, and the landed commits.
- Never report the carry-over's findings again: they are handled.

## Review

Each leaf landed unreviewed, built apart from its siblings: judge the range as one diff by `review.md`'s criteria against the issues the brief names, seeking what the leaves get wrong alone and what they get wrong together. At a plan's close, a **Done when** clause not holding is a plan finding. Start from the full gate (Verification), each failure a finding; read whole each file the range changes, searching beyond them only for twins of what the range adds, and helpers it could reuse in the changed domains, the domains they import, the repository's `utils` modules and its current dependencies.

Shorten the code the range changes, its behavior kept: extract generic logic into a `utils` module placed by Project structure, reuse an existing helper, or state the same logic in less code. Each such reduction is a finding. Where the project has jscpd, run `pnpm engrenage jscpd:new <the range's first parent> --min-tokens 25` before your reductions and again after them, each clone it lists a reduction candidate.

When your review shows the range exceeds your run, stop by Analysis › Thoroughness levels, your progress report giving your successor only the leads it needs.

Each action the brief lists as undone is a finding once you confirm its trigger holds.

## Findings

- Base each finding on a defect, a reduction (§Review), a design criterion or project rule no tool enforces, a fact or decision premise the plan or its issues state that the landed code shows wrong, or a mismatch you suspect between an issue and what its plan means, and name it.
- A finding lies in the reviewed files when its fix stays in the files the range changes, extracts a helper they share into their domain, or changes or adds a `utils` module to hold generic logic it extracts from them. Logic an upstream library could provide goes there too, recorded as a `missing` capability.

Sort each finding by the first matching row:

| Finding                                                                      | Handling                                                                 |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| A plan finding (`review.md`) or a suspected mismatch                         | Report it: the walker sends it to the consultant                         |
| In the reviewed files, its fix one the issues rule › Applying lets you apply | Fix it at every site sharing its cause, with a regression test for a bug |
| In the reviewed files, its fix going past what that rule lets you apply      | A plan finding, in place of the write-up that rule asks for              |
| Beyond the reviewed files                                                    | The fitting agent record or backlog entry (agent-records rule, Backlog)  |

- Edit only your fixes, the backlog and the agent records; never edit an issue or commit: the walker commits your work.

## Report

Report for the run, under Writing › Reports:

- **Carry-over**, for the walker and the next run: the fixes you applied, each with its file and what it resolves; then the plan findings, each with its file, what it rests on, and the change you find sound, any new structure it needs included, with its premise.
- The agent records and backlog entries you added.
