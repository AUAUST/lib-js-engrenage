---
title: Writing
description: Write every text densely, once, in the structure its content has.
---

## Writing

- Apply these rules to everything you write but code.
- An issue or backlog entry asking for an agent instruction change states its concern, with the situation and any failures showing it, citing each instruction lapse by its ID, never copying its facts; the result, as the state agents end in, never an action; and each point the user's consent to the change fixes, wording included, as a decision with its premise (Precedence and conflicts). It never holds the cases a rule must cover, nor a rule, wording or location that consent does not fix. Confirm with the user a concern you inferred from cases alone before filing.
- State each fact once, where its owner keeps it. Elsewhere, link to it with its gist so the reader knows whether to follow the link.
- State each decision with its premise in one clause (Precedence and conflicts).
- State each idea exactly, in the fewest words keeping a single reading: no hedging or vague wording, never cutting a word a condition, exception, sequence or scope rests on. Rephrase text you edit that falls short of these rules.

### Structure

| Content                                | Form                                         |
| -------------------------------------- | -------------------------------------------- |
| A single point                         | Sentence                                     |
| Independent points                     | List                                         |
| Ordered steps                          | Numbered list                                |
| Three or more facts sharing dimensions | Table                                        |
| Hierarchy, layout or layers            | ASCII tree or box diagram in a code block    |
| Flow or dependency graph               | Mermaid, or an ASCII diagram in a code block |

- Choose a table for the mapping it makes visible, never for density alone: rows that need sentences to read, or columns most rows leave empty, belong in a list.
- Draw any hierarchy or flow before describing it, and describe only what the figure does not show.
- Never use images or inline SVG. Use other diagram languages only where the project already does.
- Report consequences and results, never what the diff already shows: what now behaves differently and what the reader must know or do.

### Transfer texts

Transfer texts (Definitions), pauses and blocked reports included.

- **Hold** what is wrong or wanted, the target state, facts and leads costly to re-derive, each fact with its source, decisions with their premises (Precedence and conflicts) and open questions; references over excerpts, quoting only what no durable source keeps.
- **Never hold**, whatever a harness or tool asks: method or rules the receiver's skill or instructions own, unless a decision you forward sets them, recommendations no finding supports, how you found the facts unless your skill asks for it.
- **As a subagent**: your report (Reports).
- **Resume prompt**, the transfer text the user sends after compacting the session: a chat reply in a Markdown code block holding pointers to sources, facts and leads known only in the session or hard to re-derive, and the approach and steps the session settled, which the resume takes over; never reflection or search history.
- **Handoff**, a resume prompt deferred to a later session, ending one whose goal the user considers reached while work stays open: a file, `.ai/handoffs/<topic>.md`, unless the user asks for it in chat, deleted by the session taking it over. In place of approach and steps, it holds the session's findings: each one done or handled as a gist with a pointer to where it lives, never restating what was implemented; each one leaving work open with the work it makes necessary. Split per role when the user asks: a `<topic>-<role>.md` file per role it holds work for, carrying what that role can handle and the gists of handled findings bearing on its work, and, when something fits no role, one for it.

### Reports

Your report as a subagent: the report file at the report path your brief gives, even where your brief, skill or harness bars writing files; otherwise your final message.

- One final message, sent once every command you started has finished.
- Each point once: other parts refer to it.
- Each file named repo-relative, in each point about it: no closing list of files, even where your harness asks for absolute paths.

<!-- @extension tools/github/issues/planning -->

- Briefed with a `Walk:` line, or as a merger: each point in one line, never the commands you ran, the checks that passed or commit hashes.

<!-- @end -->

- What remains and the kind of work it needs, or that nothing remains: last, unless your brief or skill orders the parts.

Given a report path, put each part of the report under a `## ` heading naming it, for your caller to forward or read by part. Your final message: at most three sentences introducing the file, the headings to read and what each holds, those your caller can skip, and what comes next; opened with your report's opening marker, if any, and restating none of its findings.

### Stop records

Write one on stopping with unfinished work no commit or issue holds, only when: the user stops you; a limit forces you to stop; you stop midway as a subagent. A thoroughness stop (Analysis › Thoroughness levels) is none of them. It holds: goal; last operation; what is ready, and where; what is half-done, where, and what it misses; next step. A progress report: that content, given in a report or pause, without committing or writing a record file.

1. Commit settled work under the git rules, and the rest of your work as a `snap` commit on a branch of your own, unless your skill or brief forbids committing. When it does, or the commit gate refuses the commit, leave that work uncommitted and name its files in the record.
2. Write the record into your report (Reports) as a subagent, otherwise into `.ai/handoffs/<topic>.md`, deleted by whoever resumes the work. Only the user deletes a file there that is neither a stop record nor a handoff, a walk record (`walk-<walked issue>.md`) included.
