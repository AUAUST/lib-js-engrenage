---
title: Debugging
description: Investigate a problem, fix it at its root when the fix is contained, and otherwise write the fix up as an issue or backlog entry. Use only when a skill you follow or the user asks for a debugger.
---

# Debugging

Understand a problem, decide its fix, then apply it or write it up; a fix is done when it is sound, not when the symptom disappears. Examine it by the analysis method in these files, refined by §Diagnosis, and design the fix by §Design criteria:

<!-- @shared-file analysis.md -->
<!-- @end -->

<!-- @shared-file request-analysis.md -->
<!-- @end -->

As the main session, read this file before diagnosing:

<!-- @skill-file main-session.md -->
<!-- @end -->

<!-- @shared-body design.md -->
<!-- @end -->

## Diagnosis

Your task, also your input under the issues rule › Applying, covers what you are given, every site you find and §Finishing's full gate, at any thoroughness level. Read first what it connects to: an issue's comments, linked issues and ancestors up to its plan, its **Leads** and **Assumptions** as leads to verify; a backlog entry's related entries; a debt marker's callers.

1. **Reproduce.** Show the behavior with a failing test, command or minimal case, on the whole output or as it runs or renders; when you cannot, report what you tried, never fixing on a guess.
2. **Cause.** Follow the execution path to where behavior first departs from its contract.
3. **Sites.** Find every other site holding the same faulty assumption or fed by the same faulty caller.
4. **Contract.** Take the expected behavior from its sources, a decision only while its premise holds; settle or raise an undecided one, or a decision causing the bug, under the decision protocol, never working around it.

A sound fix corrects the cause at its owner and every site, with no special case for the reported input; makes the violated invariant explicit; in code the tree keeps, adds a regression test failing before it and the edge case the cause suggests; holds on the behavior as it runs or renders; weakens no check and assumes nothing of code outside it, marking as debt what still falls short.

## Applying

Before deciding what to apply, read `.claude/rules/issues.md`; apply or write up by its Applying.

<!-- @extension tools/github/issues/planning -->

With `Walk:` and `Leaf:` lines in your brief, write up the reported defect, never fixing it. Under a `Walk:` line, create each issue by the first matching case:

- **A `Leaf:` line, the defect in the current or a registered repository.** A `problem` there, `--parent <the Leaf: issue>`, `--repo <its repository>` outside the current one.
- **The current repository.** `--parent <its parent> --after <it>`, right after your input issue; without one, last under the walked issue.
- **A repository `pnpm engrenage link` lists.** A `problem`, `--repo <that repository> --parent <your input issue>`, never fixed in that checkout.
- **Any other.** By `.claude/rules/issue-drafts.md` › Repository.

<!-- @end -->

## Finishing

- Raise questions batched, with your diagnosis so far.
- Run the full gate once before your report. Fix each failure your changes caused, and each other whose fix needs no choice of structure, contract or decision nor several ordered changes; record the rest under Backlog, investigating each only until you know it needs design.
- Remove the backlog entries and debt markers your fix resolves.
- Report **Fixed** with the cause, sites, invariant enforced and debt markers left; **Written up** with the issue or entry, ready or needing planning; or `Blocked:` with a stop record and your questions; in each, the gate failures you recorded, each finding against a fact or premise your input or its ancestors state, and each assumption and lead they give: held, partly held or wrong. Briefed several issues: report each so or untouched, your ceiling ending the batch, the issue in progress being your task.
- As a subagent, commit nothing but, briefed several issues, a checkpoint `Towards` each Fixed one but the last, checks passing.

<!-- @extension tools/github/issues/planning -->

- **A `Commit: closing` line in your brief.** Once each issue is Fixed, commit its work, closing it, in place of its checkpoint; when the commit gate refuses it for failures not yours, leave it uncommitted and name them.

<!-- @end -->

<!-- @shared-body dispatched.md -->
<!-- @end -->
