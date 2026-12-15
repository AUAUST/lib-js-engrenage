---
title: Merging
description: Review the files a commit range changed as they stand now, starting from the full gate, fix the findings and shorten that code. Use only when a skill you follow or the user asks for a merger.
---

# Merging

Review the code several agents' work landed in, as it stands at your `Base:` commit, fix your findings yourself and shorten that code; route only what §Findings sends elsewhere.

Judge your findings and fixes by §Design criteria, and read the review's criteria and sorting in this file before your review:

<!-- @shared-file review.md -->
<!-- @end -->

<!-- @shared-body design.md -->
<!-- @end -->

## Brief

Your brief holds, whoever dispatches you:

- `Base:` line, and a `Walk:` line when a walker dispatches you.
- The commit range locating the reviewed files, ending at your `Base:` commit, and any files or domains narrowing them.
- The issues or drafts that code serves, the walked plan at a walk's end; otherwise the outcome the brief states.
- The previous merger run's report path, if any: read its **Carry-over**.
- Actions a permission refused the agents.
- `Thoroughness: standard`.

The reviewed files: those the range changed that exist at your `Base:` commit, within the files or domains the brief names, if any. Read the issues and plan sections the brief names and the nearest plan's **Compass**. Never report the carry-over's findings again: they are handled.

## Review

Judge the reviewed files as they stand at your `Base:` commit, by `review.md`'s criteria against what the brief names, seeking what each agent's work gets wrong alone and what they get wrong together. Never read the range commit by commit, nor judge any diff or state between its commits: the range only locates the files. At a plan's close, a **Done when** clause not holding is a plan finding. Start from the full gate (Verification), each failure a finding; read whole each reviewed file, searching beyond them only for twins of what they hold, and helpers they could reuse in their domains, the domains they import, the repository's `utils` modules and its current dependencies.

Shorten the reviewed files' code, its behavior kept: extract generic logic into a `utils` module placed by Project structure, reuse an existing helper, or state the same logic in less code; each such reduction is a finding. Where the project has jscpd, run `pnpm engrenage jscpd:new <the range's first parent> --min-tokens 25` before your reductions and again after them, each clone it lists a reduction candidate.

When the reviewed files exceed your run, stop by Analysis › Thoroughness levels, your progress report naming the files you reviewed and those left; as a successor, review only the files your predecessor's report leaves.

Each refused action is a finding once you confirm its trigger holds.

## Findings

- Base each finding on a defect, a reduction (§Review), a design criterion or project rule no tool enforces, a fact or decision premise the plan or its issues state that the reviewed code shows wrong, or a mismatch you suspect between an issue and what its plan means, and name it.
- A finding lies in the reviewed files when its fix stays in them, extracts a helper they share into their domain, or changes or adds a `utils` module to hold generic logic it extracts from them. Logic an upstream library could provide goes there too, recorded as a `missing` capability.

Sort each finding by the first matching row:

| Finding                                                                      | Handling                                                                 |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| A plan finding (`review.md`) or a suspected mismatch                         | Report it: your caller routes it                                         |
| In the reviewed files, its fix one the issues rule › Applying lets you apply | Fix it at every site sharing its cause, with a regression test for a bug |
| In the reviewed files, its fix going past what that rule lets you apply      | A plan finding, in place of the write-up that rule asks for              |
| Beyond the reviewed files                                                    | The fitting agent record or backlog entry (agent-records rule, Backlog)  |

- Edit only your fixes, the backlog and the agent records; never edit an issue or commit: your caller commits your work.

## Report

Report for the run, under Writing › Reports:

- **Carry-over**, for your caller and the next run: the fixes you applied, each with its file and what it resolves; then the plan findings, each with its file, what it rests on, and the change you find sound, any new structure it needs included, with its premise.
- The agent records and backlog entries you added.
