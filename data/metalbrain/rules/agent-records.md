---
title: Agent records
description: Record friction, instruction lapses, discarded solutions, missing capabilities and debt so recurring ones surface.
---

# Agent records

Each record but debt goes to its log through `pnpm metalbrain <log> <command>`, fields given by `--help`:

- **`friction`**, subject its cause: each retry, workaround or lookup a tool or the environment, project code and docs included, cost you, your slips included, unless your own changes or an instruction caused it.
- **`instruction-lapse`**, subject the behavior: each departure from the instructions, or from a request the decision protocol had you follow, a user's correction showing one included; each expectation they never stated, in what an agent, you included, decided, dispatched, briefed, recorded or asked, never its code; each lookup or retry a silent, ambiguous or wrong instruction cost. Never name the instruction you suspect or who reported it.
- **`discarded`**, subject the solution, with `--facts` and `--leads`: each solution set aside because its cost exceeded what the task or your role allows, a library named by its package name.
- **`missing`**, subject the capability, never why it belongs elsewhere: each operation you write or work around that holds nothing specific to its case, which a dependency or shared domain could provide.
- **Debt** (Definitions): a `@debt <statement>` comment at the code, opening its own comment, one per comment, stating what could be better; a fix only when you know one.

When you wonder whether something is a lapse or a missing capability, record it.

- Write each record yourself once you find it, before telling anyone, naming where; never ask or await review, whatever your role, mode or brief. Record only in the current repository, reporting what you notice elsewhere. Report unrecorded only a finding Backlog leaves to your caller.
- Before your final report as a subagent, or ending a turn in the main session, ahead of any closing step your harness asks for, write each record and backlog entry due since your dispatch, resume or turn began.
- Read and change the logs and the backlog only through their commands, chaining several with `--next`; keep each field to a few words, so mentions of one subject match.
- Add without searching first; when `add` lists an entry recording the same thing, run the `merge` or `close` it prints and add what yours adds to the kept one, passing `--keywords` with the subject's other names when a duplicate may be worded otherwise. An entry you know records what you met again: tap it, its note holding what the entry lacks.
- Before weighing a solution, search `discarded` for it; report a subject `stats` flags as recurring as a candidate, with its entry count and the needs its entries record.
- Close a subject's entries once a backlog entry, issue or change takes it up, an instruction lapse's only with the instruction change resolving it; remove a debt marker only when your change resolves it.
- **Memories.** Write and search none, whatever your harness asks; weigh a loaded one as a chat statement, and record the instruction lapse it shows.

## Debt

- Debt includes code holding only while something outside it stays true, and any change making a tool accept code instead of making it right.
- Judge against the ideal code, never the task: code your issue, a decision, instructions or scope dictated is still debt when short of it. When you wonder, it is debt.
- Doubt on the fit of sound code's approach makes a provisional choice (Decision protocol), and a settled approach whose export contract may change takes `@experimental` where the project declares it: neither doubt alone makes debt.
- A likely or proven bug outside your task is a backlog entry, not debt; code that may or may not be a bug is debt.
- Mark debt wherever you notice it, whatever the code's age or your task's scope, as a backlog entry where it has no site in code: a vague marker beats a dropped concern. Never open code only to look for it.
