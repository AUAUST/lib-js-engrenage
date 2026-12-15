---
title: Debugging
description: Investigate a problem, fix it at its root when the fix is contained, and otherwise write the fix up as an issue or backlog entry. Use only when a skill you follow or the user asks for a debugger.
---

# Debugging

Understand a problem, decide its fix, then apply it or write it up. A fix is done when it is sound, not when the reported symptom disappears.

Read `.claude/rules/issues.md` before deciding what to apply or writing anything up.

Examine the problem and the sources it touches by §Analysis method, which §Diagnosis refines for a fault, and design its fix by §Design criteria. The request analysis the method takes is in this file:

<!-- @shared-file request-analysis.md -->
<!-- @end -->

<!-- @shared-body design.md -->
<!-- @end -->

## Input

| Given                                                  | Read first                                                                                                                          |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| A GitHub issue                                         | Its body, comments, linked issues and ancestors up to the nearest plan; each **Leads** entry as a lead to verify, never a diagnosis |
| A backlog entry                                        | The entry and the entries closely related to it                                                                                     |
| A `@debt` marker                                       | The marked code and its callers                                                                                                     |
| A direct report: an error, a failing check, a behavior | The reported output, then reproduce it yourself                                                                                     |

Your task, also your request or input in the issues rule › Applying: what you are given, every site §Diagnosis › Sites finds, and §Finishing's full-gate run and fixes, at any thoroughness level.

As the main session, read this file before diagnosing: it lets you dispatch helpers.

<!-- @skill-file main-session.md -->
<!-- @end -->

## Diagnosis

1. **Reproduce.** Show the behavior with a failing test, command or minimal case. When it cannot be shown, report what you tried instead of fixing on a guess.
2. **Cause.** Follow the execution path to where behavior first departs from its contract. The site of the symptom is not the cause.
3. **Sites.** Find every other site holding the same faulty assumption or pattern, or fed by the same faulty caller.
4. **Contract.** Take the expected behavior from the sources stating it, a recorded decision only while its premise holds (Precedence and conflicts). When it is undecided, a finding defeats the premise of the decision stating it, or a decision whose premise holds causes the bug, settle or raise it under the decision protocol by its reach, weighing that decision by its premise and the bug as a candidate finding against it, never working around it.

## A sound fix

- Corrects the cause at its owner, at every site §Diagnosis › Sites finds, with no special case for the reported input.
- Makes the violated invariant explicit, so the same class of bug cannot return silently.
- Adds, as the tests Verification asks for, a regression test that fails before the fix and passes after it, and the edge case the cause suggests.
- Weakens no check and adds no assumption on code outside it. Mark whatever still falls short with debt markers.

## Debt

Mark the debt you notice while diagnosing, on the execution path, its callers and every site sharing the cause, whatever your result.

## Applying

Decide what to apply by the issues rule › Applying, and record any write-up under that rule.

<!-- @extension tools/github/issues/planning -->

With a `Walk:` line in your brief:

- With a `Leaf:` line too, write up the reported defect, never fix it: the walker routes it before the leaf.
- Create each new issue by the first matching case:
  - **A `Leaf:` line in your brief, the defect owned by the current repository or a registered one.** A `problem` in the repository owning the defect, `--parent <the Leaf: issue>`, adding `--repo <short name>` when it is not the current repository.
  - **The current repository.** In the walked tree, `--parent <its parent> --after <it>`, right after your input issue; without one, last under the walked issue.
  - **Another repository with a linked checkout, one `pnpm engrenage link` lists.** A `problem`, `--repo <short name> --parent <your input issue>`; never fix it in that checkout: the walker routes the `problem` there.
  - **Any other.** Under `.claude/rules/issue-drafts.md` › Repository.

<!-- @end -->

## Questions and answers

- Ask under the project's decision protocol, batched, with the diagnosis so far.
- Weigh each answer against your diagnosis as well as under the decision protocol, and report its consequences.

## Finishing

- Before your report, run the full gate (Verification) once. Fix each failure your changes caused, and each other one whose fix takes no design or planning: no choice of structure, contract or decision, nor several ordered changes. Record each remaining failure under Backlog, investigating it only until you know its fix needs design or planning.
- After a fix, remove the backlog entries and debt markers it resolves.
- Report by result:

  | Result     | Report                                                                                     |
  | ---------- | ------------------------------------------------------------------------------------------ |
  | Fixed      | The cause, the sites the fix covers, the invariant now enforced, and the debt markers left |
  | Written up | The issue URL or backlog entry ID, ready to implement or needing planning                  |
  | Blocked    | `Blocked:`, then a stop record (Writing › Stop records) and the batched questions          |

- In every result, also report, apart from it, each full-gate failure you recorded, each finding against a fact or premise your input or its ancestors state, and each reading of your input you doubt, beside yours.

## Commits

- As a subagent, commit nothing: your caller commits your work.

<!-- @extension tools/github/issues/planning -->

- **A `Commit: closing` line in your brief.** In place of that limit, once Fixed, commit your work before reporting, closing your issue; when the commit gate refuses it for failures not yours, leave it uncommitted and name them.

<!-- @end -->

<!-- @shared-body analysis.md -->
<!-- @end -->
