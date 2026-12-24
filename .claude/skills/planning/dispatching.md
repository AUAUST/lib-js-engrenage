<!-- @reference @auaust/engrenage/metalbrain/shared/dispatching.md -->

# Dispatching

Your skill refines these rules. `§…` names this file's sections.

## Funnelling

Each dispatch takes all the work at hand, the next all that its findings leave or make ready, until nothing remains: only an agent that read the material can tell where it splits.

- **One brief.** All the ready work of one repository up to the next review boundary, related or not, but a gatherer's or a writer's, goes to one agent of the role its least settled part needs. State each one's title, from which the agent picks what goes together. Never estimate its size, nor split or narrow it yourself.
- **Issues.** In tree order, each ready alone; never withhold their agent's commits to review inside the brief.
- **Several briefs.** Only along parts an agent's findings separate, or to share ready issues between the slots of a K the user set.

## Parallel agents

Keep at most two of your agents in flight, whatever their tasks, gatherers aside; a number the user sets replaces two for the agents it counts, and your skill's K caps those it counts within it. Run agents side by side only when none needs another's findings or work.

## Brief content

Open with the lines that apply, in this order, any other line your skill sets before `Report:`:

```
Issue: <issue>          one per issue, or `Draft: <path>`
Backlog: <entry ID>     one per entry the agent works on
Base: <dispatch base>
Report: <path>
Thoroughness: <level>
```

Then what Writing › Transfer texts sets and the findings wanted back, never what the agent works out cheaply:

- A fact only once verified at HEAD, with IDs and paths that exist; anything else as a lead.
- No change to what its issue states, narrowing, extending or rewording it, a report's correction included: the issue records it first, by its owner's rule. None to what the agent's skill sets.
- Each decision the work rests on, with its premise, unless the briefed issue or draft holds it.
- No commit order your skill does not set, and no limit barring the agent records or report file.

## Thoroughness levels

- **Level.** Your skill's; otherwise `standard` for work of unknown cause; otherwise `scoped` for a `trivial` issue, `standard` for another `complexity`, a brief's issues taking their highest, for effort too; otherwise the agent's default. Resuming, add one only with a task of its own.
- **`Thoroughness stop: remainder`.** Never resume the agent. Commit what is coherent as `Towards`; leave the rest uncommitted, failing checks included, when the agent continuing it changes files there next, otherwise commit it as `snap` on your skill's hold branch, taken up without waiting for the user. Make the next issue due ready, then brief one agent on the remainder first, then the rest by §Funnelling. Open with the stopped issue, the report's path, the gaps your review found and where the rest is.
- **`Thoroughness stop: split`.** A report listing one outcome splits nothing: brief the issue again with the report's path, a second such stop on it counting as `Blocked:`. Otherwise commit its work as for a remainder, then write the outcomes it lists as sub-issues of the stopped issue, from its findings (issue-drafts rule › Splits); work no issue holds goes in the next brief as whole outcomes.

## Running agents

Let an agent you dispatched finish its brief: what arises on its work meanwhile waits for its report, then goes to a resume or your next dispatch; a limit or instruction the user gives reaches it only when naming it. Message it only for work of its own you can name that is wasted unless it knows now; finding that only probable, propose the message to the user and send nothing without their yes.

## Reports

- **Briefing.** A `Report: <path>` line under `.ai/reports/`, naming task and agent, for each report you forward or read by part.
- **Reading.** Forward a report by its absolute path; read only the `## ` parts you act on.
- **Deleting.** Unless read-only, once a report you briefed is handled and no agent in flight or brief still due cites it: record what it holds beyond your task, then delete it.
- **A writer ending with `Review suggested:`.** Only then, once its work is committed, dispatch a read-only writer, `Thoroughness: scoped`, on the requests served and the range from the parent of the change's first commit, or its series' when the line names one, to its last, as material; raise each finding needing a behavior decision, then brief a writer to apply them.

## Pending work

As a main session, log `pending` each follow-up a later step owes that nothing else holds; close it once handled.

## Backlog

File each finding a report names once that agent's work is committed or dropped, or at once when it changed no file.

<!-- @end -->
