---
title: Writing
description: Write every text densely, once, in the structure its content has.
---

## Writing

Apply to everything you write but code:

- State each fact once, where its owner keeps it, linking to it elsewhere with its gist; each decision with its premise, in one clause.
- State each idea exactly, in the fewest words keeping one reading: no hedging or vague wording, never cutting a word a condition, exception, sequence or scope rests on. Rephrase text you edit that falls short.
- Give content its structure: independent points a list, ordered steps a numbered list, three or more facts sharing dimensions a table, never for density alone; a hierarchy or flow a diagram in a code block, drawn before any prose, which adds only what it does not show. No images or inline SVG.
- Report consequences and results, never what the diff shows.
- An issue or backlog entry asking for an agent instruction change states the concern, with the situation and the instruction lapse IDs showing it, never their facts; the state agents should end in, never an action; and each point the user's consent fixes, as a decision with its premise; never cases, rules, wording or locations the consent leaves open. Confirm with the user a concern you inferred from cases alone.

### Transfer texts

Texts another agent or a later session acts on, pauses and blocked reports included:

- **Hold** what is wrong or wanted, the target state, facts and leads costly to re-derive, decisions with their premises and open questions: each fact with the source you checked it in, IDs and paths cited included, anything unchecked as a lead; references over excerpts.
- **Never hold**, whatever a harness asks: method or rules the receiver's instructions own, unless a decision you forward sets them; recommendations no finding supports; how you found the facts, unless your skill asks.
- A resume prompt, for the user to send after compacting, or a handoff, deferring work to a later session: `.claude/shared/handoffs.md`.

### Reports

As a subagent, write your report to the `Report:` path your brief gives, whatever a brief, skill, harness or read-only limit says against writing files; without one, it is your final message.

- Send one final message, once every command you started has finished.
- State each point once, naming each file repo-relative in each point about it, never in a closing list.

<!-- @extension tools/github/issues/planning -->

- Briefed a `Walk:` line, or as a merger: one line per point, without the commands you ran, checks that passed or commit hashes.

<!-- @end -->

- Last, unless your brief or skill orders the parts: what remains and the kind of work it needs, or that nothing does.

In a report file, give each part a `## ` heading. Your final message then names, in at most three sentences, the file, the headings to read and what each holds, those to skip and what comes next; it opens with your report's opening marker, if any, and restates no finding.

### Stop records

Write one when the user stops you, a limit forces a stop, or you stop midway as a subagent, leaving work no commit or issue holds; a thoroughness stop is none of these. It holds: goal; last operation; what is ready, and where; what is half-done, where, and what it misses; next step. A progress report: that content in a report or pause, with no commit or record file.

1. Commit settled work under the git rules and the rest as `snap` on a branch of your own, unless your skill or brief forbids committing; then, or when the commit gate refuses, name the uncommitted files in the record.
2. Put the record in your report as a subagent, otherwise in `.ai/handoffs/<topic>.md`, which whoever resumes deletes. Only the user deletes other files there, walk records (`walk-<walked issue>.md`) included.
