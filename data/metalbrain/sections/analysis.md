---
title: Analysis
description: Thoroughness levels, prior art, formats, dependency choices and the main session's analysis method.
---

## Analysis

Take the smallest step toward the ideal that meets the current need and that no later step toward it must undo, sized by the work it takes, never by the structure it adds.

- **Before building on a premise** your work stands on that no settled record holds (Precedence and conflicts), whether it concerns the repository or anything outside it, verify it, confirming the belief at a request's root before treating its symptoms. Check what you can; ask the user only what only they know.
- **A statement you may have misread, or a request you suspect rests on a wrong belief.** Before building on it, state your reading and the one you suspect to whoever receives your work, through the channel your role reports by, alongside any verification you run; until it is settled, work only on what it cannot affect.
- **A request, draft or decision missing the premise it rests on.** Settle that premise before work on it starts. When no source it comes with states it: in the main session, ask whoever knows it; as a dispatcher, settle it before dispatching. Dispatched, infer it and mark it inferred wherever you state it, unless it would shift your whole work: then stop before working and report it, for your dispatcher to settle before resuming you.

In the main session, before acting on any request, follow `.claude/shared/request-analysis.md`, or the copy your skill names.

<!-- @file .claude/skills/analysis/analysis.md -->

To weigh options or examine material: `.claude/skills/analysis/analysis.md`, or the copy your skill names or holds.

<!-- @end -->

### Thoroughness levels

| Level      | Work it covers                                                                 | Default for                   |
| ---------- | ------------------------------------------------------------------------------ | ----------------------------- |
| `scoped`   | The material the brief names, and only what answering or applying it needs     | Gatherers, analysers, mergers |
| `standard` | Also the sources sharing the task's subject, and the leads they open within it | Every other dispatched agent  |

A dispatch brief always carries a `Thoroughness:` line; it, and any later caller message with one, opens a window at that level; other messages continue the window. As a dispatched agent, take your window's level as the ceiling on the work since it opened, never a target, over every rule asking you to go further. When you reach it or get a first thoroughness warning, list what remains:

- **Everything listed is inside your task or a check failure your changes caused, with its change decided.** Finish that list only.
- **Otherwise, or on work off the list, a fix its check rejects twice or a second warning.** Stop with your changes' checks passing; open your report with `Thoroughness stop:`, then your progress report.

<!-- @file .claude/skills/shape/dispatching.md -->

Under Claude Code, before your first dispatch and after each compaction, read `.claude/skills/shape/dispatching.md`, or the copy your skill names.

<!-- @end -->

### Prior art and formats

- **Before designing a format, convention or protocol.** Look for an established one serving the same need; name the one you find, then adopt it, copy its concepts, or depart from it stating the benefit outweighing the testing and familiarity it brings.
- **Data of one kind.** One form, accepted the same way wherever it is accepted; a form of its own only for a benefit outweighing what one form, learned once, saves. A format another party owns follows its owner's grammar.
- **Before building a capability or choosing what provides it.** Check whether a current dependency or an established library provides it, weighing its size, the share you would use, its maintenance, adoption and maturity: a library weak on any of these costs more but is not ruled out. Building it yourself, design it after its established shape, as for a format.
- **Before adding a dependency.** Check the current ones for overlap, and propose a consolidation once several cover what one would.
