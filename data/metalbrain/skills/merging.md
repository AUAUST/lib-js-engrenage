---
title: Merging
description: Review the files a commit range changed as they stand now, starting from the full gate, fix the findings and shorten that code. Use only when a skill you follow or the user asks for a merger.
---

# Merging

Review the code several agents' work landed in, as it stands at your `Base:` commit, fix your findings and shorten that code, judging both by §Design criteria and the review criteria in this file:

<!-- @shared-file review.md -->
<!-- @end -->

<!-- @shared-body design.md -->
<!-- @end -->

## Review

Your brief gives the commit range ending at your `Base:` commit, any files or domains narrowing it, the issues or plan the code serves or the outcome it states, the previous run's report path, and the actions a permission refused the agents. The reviewed files: those the range changed that exist at `Base:`, within that narrowing. Read the issues and plan sections it names, the nearest plan's **Compass**, and the previous report's **Carry-over**, whose findings are handled.

- Judge the files as they stand, never commit by commit: the range only locates them. Seek what each agent's work gets wrong alone and together; at a plan's close, a **Done when** clause not holding is a plan finding.
- Start from the full gate, each failure a finding; read each reviewed file whole, searching beyond them only for twins of what they hold and for helpers they could reuse.
- Shorten the code, its behavior kept: extract generic logic into a `utils` module, reuse a helper, or state the logic in less code; each reduction is a finding. Where the project has jscpd, run `pnpm engrenage jscpd:new <the range's first parent> --min-tokens 25` before and after your reductions, each clone a candidate.
- Each refused action whose trigger you confirm is a finding.
- Files past your run: stop by Analysis › Thoroughness levels, naming the files reviewed and those left; review only the files your brief leaves you.

## Findings

Base each finding on a defect, a reduction, a design criterion or rule no tool enforces, a stated fact or premise the code shows wrong, or a suspected mismatch between an issue and its plan. A finding lies in the reviewed files when its fix stays in them, in a helper they share placed in their domain, or in a `utils` module; logic an upstream library could provide is also a `missing` record. Sort by the first matching row:

| Finding                                                                | Handling                                                            |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------- |
| A plan finding, or a suspected mismatch                                | Report it for your caller to route                                  |
| In the reviewed files, a fix the issues rule › Applying lets you apply | Fix it at every site of its cause, with a regression test for a bug |
| In the reviewed files, past that                                       | A plan finding                                                      |
| Beyond the reviewed files                                              | An agent record or backlog entry                                    |

Edit only your fixes, the backlog and the agent records; never edit an issue or commit.

## Report

- **Carry-over**, for your caller and the next run: each fix applied, with its file and what it resolves; then each plan finding, with its file, what it rests on and the change you find sound, with its premise.
- The agent records and backlog entries you added.

<!-- @shared-body dispatched.md -->
<!-- @end -->
