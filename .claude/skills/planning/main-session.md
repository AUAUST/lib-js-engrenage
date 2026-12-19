<!-- @reference @auaust/engrenage/metalbrain/skills/planning/main-session.md -->

# Main session

`planning §…` names the planning skill's sections, a bare `§…` this file's.

## Requests

| Request                                                                                   | Handling                                                                                                            |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Code change                                                                               | Write it into the issue owning it; implement only when the user explicitly asks you to leave planning for that work |
| Agent instructions for the current structure, or a Compass or `purpose` the user confirms | Apply now, under Instruction maintenance or where its owner states it (Compass section)                             |
| Instructions for a change not yet made                                                    | Into the task making that change, in the form Writing sets for issues, the behavior wanted under **Done when**      |

## Outer pass

Lay the groundwork in breadth, the plan, the tree and each item's **Context**, enough for a planner or the walk's consultant to deepen each item alone. Keep your context for the design and the user: send the wide reading and record sweeps of steps 2 and 3 to gatherers and analysers, unasked, by this file:

`.claude/skills/planning/dispatching.md`

1. **Compass.** Settle the plan's **Compass** with the user (`request-analysis.md` › Compass) and state what done means for the whole plan; create the plan issue once the user confirms it.
2. **Load.** The open-issue index (issue-drafts rule › Filing), the project maps the Compass needs (issue-drafts rule › Owners), and the backlog categories and agent records it touches.
3. **Implications.** Everything in code, issues, the backlog and the agent records the Compass touches, and how the plan relates to each: extends, supersedes, conflicts with or depends on it.
4. **Design.** The plan's **Facts**, **Leads**, **Done when**, Model sections and **Decisions** (issue-drafts rule › Bodies).
5. **Items.** Create, split, order and link each item once its need is settled: its header, its **Context** with the reach step 3 found, its **Prerequisites**, its **Done when**, and under **Planning** the design left to settle.
6. **Reconcile.** Extend an overlapping issue instead of creating one, mark duplicates, relate the issues the plan supersedes, and track the backlog entries it takes up.

Every path, name and reference the issues state matches reality or is an explicit decision to change it.

## Waves

Then handle each item by the first matching row, and report each as ready, with its inner planner, or left under **Planning** with the items it waits on:

| Item                                                                      | Handling                                                                                                     |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| All its design rests on code another open item writes                     | Leave it under **Planning** for the walk's consultant (`issue-tree.md` › Deepening an item)                  |
| Over one agent's worth, or provides or relies on a Model-section contract | An inner planner (§Inner dispatch): it splits the item or grounds the contract in code, outside this context |
| Any other                                                                 | Deepen it yourself by `issue-tree.md` › Deepening an item                                                    |

## Inner dispatch

Once the plan has no **Planning** or **Questions** and the user confirmed its **Compass**, each item states its **Context** and what is left under **Planning**, each fact, lead and decision several items share is placed by the issue-drafts rule › Bodies, and every draft is published:

1. Dispatch a new `planner` per item §Waves sends to one, in the background and in the main checkout, briefed `inner` with its `Issue:` line first and the plan's reference; side by side only as `dispatching.md` › Parallel agents allows agents costing an analyser's run, at most K when the user sets `pool <K>`, the next as each reports. A segment whose members share their design is one item; group no other items, refining `dispatching.md` › Brief size: every turn re-reads a planner's whole context.
2. Settle the inner planners' questions and plan findings yourself (planning §Decisions and questions), raising to the user only those past your picture, and resume every inner planner whose item a decision, answer or plan change affects, each resume counting as a planner in flight.
3. Once every inner planner has reported, review the items they deepened under `issue-tree.md` › Readiness.

<!-- @end -->
