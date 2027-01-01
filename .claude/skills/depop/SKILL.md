---
name: depop
description: Work through a project's backlog for hours, without known steps,
  sorting it, then dispatching one group of entries after another to be fixed
  and reviewed, and report what the project gained and what waits on the user.
  Use only when the user invokes it.
disable-model-invocation: true
---

<!-- @reference @auaust/metalbrain/skills/depop.md -->

# Depop

Work through what the project's backlog shows as gaps, so that noise drops, easy entries are fixed and real findings are filed where the user sees them. The backlog is the default source: consider beside it whatever else shows known defects, cleanup or improvements. Judge the run by what the project gained, never by the count of closed entries.

You pick, record and report; agents read and change the code. Read no code and no diff: only entries, command output and the report parts you act on.

Before the first dispatch and after each compaction, read these files, the main checkout's current branch being the working branch and K 1:

`.claude/skills/depop/dispatching.md`

`.claude/skills/depop/worktree-dispatch.md`

Brief each `debugger` and `reviewer` with `Run: <record path>` and `Commit: closing`.

Hold work on the hold branch `<agent>/depop-<group>`; at the start, report each such branch as held work.

## Record

Keep `.ai/handoffs/depop.md`, which you alone write, current at each step:

- the limits and decisions, in the user's words;
- the table: each group, its entries, sites, suspected cause, consequence and state;
- the last reviewed commit, at first the run's start; what its review left unread; and, since it, each point deserving a second look and each action refused an agent;
- each change the user should know of.

After a compaction, read it, then take the rest from the entries, the commits and the pending log.

## Before the user leaves

1. **Limits.** Read the record a previous run left: continue that run if it did not end, otherwise replace the record. Agree which subjects and kinds of change are out, proposing its limits.
2. **Sort** (§Sorting).
3. **Questions.** Put to the user, in one batch, each question within the limits `pnpm metalbrain backlog questions` lists. Write each answer on its entry as a decision and end its wait.

## Sorting

Dispatch one `analyser`, changing nothing but the backlog, on every entry and other source within the limits. It groups them by shared site or suspected cause, each group takeable, waiting, or unread when it did not read its code, relating and setting aside entries as Backlog sets. Wanted back: the groups as the record's table, the duplicates, which you merge, and the entries the code already satisfies, which you close. With too few entries to group, write the table yourself.

Sort again only once no group is left to pick while entries are unsorted or due, as `pnpm metalbrain backlog list --due` lists them.

## Loop

1. **Pick** the next group not waiting from the table, never from code or an agent's suggestion: work an agent left half-done, then the first of:
   1. known defects, by consequence;
   2. groups whose sites the run changed;
   3. groups sharing a cause;
   4. single improvements;
   5. unread groups.
2. **Review** first, when picking it makes one due (§Review).
3. **Dispatch** one `debugger` on that group alone, `dispatching.md` › Funnelling's work at hand, stating what the code should gain.
4. **Update** the record from its report. The work it left unfinished and each defect it recorded join the table.

## Review

A review is due at the first of:

- the next group leaves the code the unreviewed changes touch;
- the unreviewed changes fill one reviewer, weighed by the count and size of their files: under about 50, a bound in trial, as every range so far, the smallest at 51, exceeded one run;
- other work will build on an unreviewed change;
- the run ends with anything unreviewed.

Dispatch a `reviewer` on the range since the last reviewed commit, briefed with the record's points, refused actions and the previous review's report. Commit its work by `worktree-dispatch.md` › Committing work, `HEAD` then being the last reviewed commit, write each finding it leaves you as an entry, and have what it left unread reviewed next. Push nothing before the run's last review.

File a finding as a GitHub issue, under the issue-drafts rule, only when it is a piece of work of its own.

## End

End the run once no group is left to pick, no sort is due or the last found none, and nothing is unreviewed; when the user stops it; or when successive groups are not worth their cost, stating the ground. One agent reporting nothing left never ends it. Mark the record ended; delete the run's reports.

Report, in this order:

1. what changed, by consequence;
2. the questions answerable in a line, each with your recommendation;
3. the changes and checks deserving the user's eye;
4. the design problems worth having in mind;
5. the issues filed and the other new findings, by entry;
6. what still waits, counted by what it waits on.

## Agent limits

| Agent      | Default effort | Effort by complexity            | Fresh up to  |
| ---------- | -------------- | ------------------------------- | ------------ |
| `analyser` | medium         | none                            | no limit     |
| `debugger` | medium         | `trivial`: low, `complex`: high | no limit     |
| `reviewer` | medium         | none                            | 100k context |

<!-- @end -->
