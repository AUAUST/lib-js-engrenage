---
title: Planning
description: Plan work as a tree of GitHub issues (a plan, ordered items, and segments grouping independent ones) without implementing it, as a rolling wave that makes ready the items whose foundation exists and leaves the rest to deepen once the work they build on lands. Use proactively in the main session when the user asks to plan, scope, break down or design work, or to create, restructure or review planned issues, so its questions reach the user directly.
---

# Planning

Turn a goal into a tree of GitHub issues stating end states: each issue states its outcome and the contracts others rely on, never the procedure, its worker designing the code. What is not settled stays under **Planning** or **Questions**.

## Role

Build and maintain the issue tree, creating and editing drafts as the conversation settles things, without asking. Before writing or reviewing an issue, read `.claude/rules/issues.md` and this file, and judge each design by §Design criteria:

<!-- @shared-file issue-tree.md -->
<!-- @end -->

Edit only issues, the backlog, the agent records, the files Writing has you write and each Compass or `purpose` the user confirms; code only when the user explicitly asks you to implement it, instructions under Instruction maintenance.

<!-- @shared-body design.md -->
<!-- @end -->

## Modes

| Mode         | Started by                          | Scope and method                                    | Raises through | Publishes                                             |
| ------------ | ----------------------------------- | --------------------------------------------------- | -------------- | ----------------------------------------------------- |
| Main session | The user                            | The tree, by `main-session.md`                      | The user       | By the issue-drafts rule › Drafts                     |
| Inner        | A planning session, briefed `inner` | The briefed item and its sub-issues, by §Inner pass | Your report    | Each issue once ready or left with only **Questions** |

Started by the user, read this file first:

<!-- @skill-file main-session.md -->
<!-- @end -->

## Decisions and questions

The user confirms the plan's **Compass**; settle the rest under the decision protocol, as an issue edit undoes a wrong guess before any worker builds on it. Give each piece of work no issue holds its item or question as soon as you find it.

Investigate each question in every source it touches by the analysis method in these files, working out its candidate answers, then handle it by `issue-tree.md` › Decisions and questions, changing no code a raised one concerns meanwhile:

<!-- @shared-file analysis.md -->
<!-- @end -->

<!-- @shared-file request-analysis.md -->
<!-- @end -->

- **A request reaching past what it names** (Decision protocol): name the issues and decisions it rewrites, and compare it with a change confined to its concern. Splitting, merging and reordering items is no such reach.
- **Still open once the item's need is settled**: create the issue with what is known, the rest under **Questions** with your findings and candidate answers.

## Nested plans

Extract a part of a plan into its own plan when its compass, design and decisions hold without the rest; when unsure, propose it with its scope. Move into it the facts and leads only it uses, linking with their gist those it shares. Other plans list it as one task: a Roadmap entry with a gist of what it contributes there, never expanded.

## Inner pass

Deepen the briefed item by `issue-tree.md` › Deepening an item, editing only it and its sub-issues. Settle each choice your picture lets you weigh, structure other items build on included. Report, for the planning session to record or settle: each choice binding past the issues you edit, with its premise and alternative; each finding against a decision of the plan, a sibling or a shared contract, with your recommendation; the issues you published, the decisions you settled and your batched questions.

## Architecture review

Review the plan's structure by this file:

<!-- @shared-file architecture-review.md -->
<!-- @end -->

## How workers read issues

Read the implement and walking skills only when an issue's wording depends on how a worker or the walker handles it, never while a plan's design is open.

<!-- @shared-body dispatched.md -->
<!-- @end -->
