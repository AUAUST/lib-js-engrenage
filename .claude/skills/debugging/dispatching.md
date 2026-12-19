<!-- @reference @auaust/engrenage/metalbrain/shared/dispatching.md -->

# Dispatching

Your skill refines these rules.

## Parallel agents

Your skill's K, when set, caps the agents it counts in flight. Run agents side by side only when none needs another's findings or work, and two costing an analyser's run or more only when the user asks or a decision needs both now.

## Brief content

What Writing › Transfer texts › Hold sets and the findings wanted back, never what the agent works out cheaply:

- A fact only once verified at HEAD, with IDs and paths that exist; anything else as a lead.
- Each decision the work rests on, with its premise, unless the briefed issue or draft holds it.
- No commit order your skill does not set, and no limit barring the agent records or report file.

## Thoroughness levels

- **Level.** Your skill's; otherwise `standard` for work of unknown cause; otherwise `scoped` for a `trivial` issue, `standard` for another `complexity`; otherwise the agent's default. Resuming, add one only with a task of its own.
- **Brief size.** One agent's worth (Definitions), related work batched; split larger work into whole outcomes before dispatch. Work arising while an agent runs goes to your next dispatch.
- **A report opening with `Thoroughness stop:`.** Commit its work towards the task, resuming the agent only on a gate refusal; then, for what remains:
  - **Past one agent's worth.** Split it into whole outcomes, sub-issues where an issue tree holds the task, never parts briefed from the report.
  - **Otherwise.** Carry it, with the stop report's path, into your next dispatch of that role beside the next ready work, up to one agent's worth; alone only when nothing else is ready. An issue's remainder joins a brief naming another issue only by moving its **Done when** clauses there.

## Delegating

Dispatch a gatherer or analyser unasked wherever its run costs less than the work in your own context: wide reading, independent investigations, record sweeps.

## Reports

- **Briefing.** A `Report: <path>` line under `.ai/reports/`, naming task and agent, for each report you forward or read by part.
- **Reading.** Forward a report by its absolute path; read only the `## ` parts you act on.
- **Deleting.** Unless read-only, once a report you briefed is handled and no agent in flight cites it: record what it holds beyond your task, then delete it.
- **A writer ending with `Review suggested:`.** Only then, once its work is committed, dispatch a read-only writer, `Thoroughness: scoped`, on the requests served and the range from the parent of the change's first commit, or its series' when the line names one, to its last, as material; raise each finding needing a behavior decision, then brief a writer to apply them.

## Pending work

As a main session, log `pending` each follow-up a later step owes that nothing else holds; close it once handled.

## Backlog

- A `Backlog: <entry ID>` line per entry the agent works on, after its `Issue:` or `Draft:` line, otherwise first.
- File each finding a report names once that agent's work is committed or dropped, or at once when it changed no file.

## Enforced by tooling

The dispatch hook checks the `Thoroughness:` line and a worker's or debugger's `Issue:` or `Draft:` line. `<owner>/<repo>#<n>` is that line's form only: commands take the one their `--help` gives.

<!-- @end -->
