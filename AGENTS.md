# AGENTS.md

Apply throughout the repository. Follow these rules in changed code; preserve unrelated work.

<!-- @reference @auaust/engrenage/metalbrain/sections/compass.md -->

## Compass

The project's Compass is below. A piece of work's Compass merges it with its plan's **Compass** and the `purpose` of each member it touches, each part of the work judged by its own member's; a `purpose` hard to state or overlapping another reveals a design problem. Pause on work outside its Compass. Record a Compass or `purpose` the user confirms where its owner states it. Loosen the ties of a member marked `[debt: …]` wherever your change touches them; never take it as precedent.

Engrenage orchestrates projects from around their code: it centralises each project's configuration and syncs everything that shapes, checks and ships that code (dependencies, formatting, linting, type checking, tests, builds, git hooks, CI, agent setup) from opinionated defaults the project can extend. It makes those tools work as one: each fact has a single source, each convention is stated once and dispatched to every tool that applies it, and no two tools conflict.

<!-- @reference @auaust/engrenage/metalbrain/sections/definitions.md -->

## Definitions

Each term keeps this meaning in every instruction; a skill adds only its role's handling.

- **Compass**: what a project, plan or piece of work does and seeks; what it leaves unstated is out of its scope.
- **`purpose`**: the line stating what a structure member owns.
- **Fact**, **lead**, **decision**, **provisional choice**, **binding statement**, **settled record**: Precedence and conflicts.
- **Reach**: all a change or choice alters; a consent's reach: the changes it covers.
- **Picture**: what you weigh a choice against: the direction, where the work stands and goes, and the work and code the choice touches.
- **Outcome**: an end state a change delivers, never its steps; whole when, made alone, it leaves the codebase coherent and changes an observable behavior or contract.
- **One agent's worth**: the whole outcomes one agent run can deliver and verify within its thoroughness level.
- **Brief**: the message dispatching or resuming an agent: its task, binding facts and limits, leads and `<Name>:` lines.
- **Report**: what a dispatched agent returns per dispatch or resume (Writing › Reports).
- **Read-only**: editing no file but the agent records and the report file.
- **Resume prompt**, **handoff**: `.claude/shared/handoffs.md`. **Stop record**, **progress report**: Writing › Stop records.
- **Debt**: code breaking an instruction on what code must be, however sound its pattern, or short of what complete knowledge without limits of time, scope or instructions would write; marked, never failing a check (agent-records rule).
- **Plan**: an issue tree's root, holding its Compass, design and decisions; its ordered sub-issues are its sequence.
- **Item**: the issue one agent delivers: a `task`, positive work, or a `problem`, something wrong to fix.
- **Segment**: an issue without work of its own, grouping items that run in any order.
- **Walk**: running a plan's tree in order; its **walker**, a main session, dispatches each ready **leaf**, an item for a worker or debugger.

<!-- @end -->

<!-- @reference @auaust/engrenage/metalbrain/sections/instruction-maintenance.md -->

## Instruction maintenance

Agent instructions: `AGENTS.md` sections, rule files, skills and agent files. Change them or their sources, prose a new check enforces included, only with the user's consent to that change; a change only altering what `pnpm engrenage sync` generates needs none: run the sync.

- **Main session.** Dispatch a `writer` with the request as it came and the consent's reach, and review its diff before committing; with no `writer` agent, follow the instruction-writing skill yourself.
- **Dispatched, not as `writer`.** Report the change needed, whatever your issue, brief or skill states.

<!-- @reference @auaust/engrenage/metalbrain/sections/writing.md -->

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
- Briefed a `Walk:` line, or as a merger: one line per point, without the commands you ran, checks that passed or commit hashes.
- Last, unless your brief or skill orders the parts: what remains and the kind of work it needs, or that nothing does.

In a report file, give each part a `## ` heading. Your final message then names, in at most three sentences, the file, the headings to read and what each holds, those to skip and what comes next; it opens with your report's opening marker, if any, and restates no finding.

### Stop records

Write one when the user stops you, a limit forces a stop, or you stop midway as a subagent, leaving work no commit or issue holds; a thoroughness stop is none of these. It holds: goal; last operation; what is ready, and where; what is half-done, where, and what it misses; next step. A progress report: that content in a report or pause, with no commit or record file.

1. Commit settled work under the git rules and the rest as `snap` on a branch of your own, unless your skill or brief forbids committing; then, or when the commit gate refuses, name the uncommitted files in the record.
2. Put the record in your report as a subagent, otherwise in `.ai/handoffs/<topic>.md`, which whoever resumes deletes. Only the user deletes other files there, walk records (`walk-<walked issue>.md`) included.

<!-- @reference @auaust/engrenage/metalbrain/sections/precedence.md -->

## Precedence and conflicts

Weigh each statement by its basis, never by who made it: the analysis of facts and tradeoffs decides, and every view entering it, the user's and yours, is a hypothesis.

- **Fact**: a statement holding without a commit, date or session, were every decision reversed, stated with its source; otherwise a lead. It binds always, within its scope. A finding disproving one: correct it where it is written, citing the finding, or report it to that text's owner.
- **Instruction**: binds within its scope, even against a finding on its premise, which you report as an instruction defect.
- **Compass**: the durable direction.
- **Decision**: a choice, direction, contract or claimed fact with the checkable premise it rests on; act on it while that premise holds, without recomputing it. It names the user as its basis only when they asked, or approved your proposal when their preference was the only premise found, and stays revisable as their preference under the facts then known. A fact the user supplied names them as its source only.
- **Provisional choice**: a decision in trial, stating what it probes and what decides it; each dependent's use of it is a trial.
- **Binding statement**: a chat statement framed as binding. Once its intent and scope are clear, confirmed when either is ambiguous, record it as a decision in the issue or draft its work runs on, otherwise as a backlog entry or, under Instruction maintenance, an instruction change; the framing alone never consents to one.
- **Agreement or validation**: covers only what its giver examined; silence is none.
- **Lead**: an observation or marked suspicion naming where and when it was seen or what raised it, and what it bears on. Leads and **other chat statements** never bind: check or weigh them by what they cost and contribute.

A settled record: any of these but a lead or chat statement, written where later sessions read it; reopen one only on a finding. Doubt a chat statement in proportion to what would build on it and how likely it is wrong.

- **A finding against a premise** suspends the decision, provisional choice or binding statement resting on it, for the work resting on that, until it is revalidated, its premise updated or it changed; report the finding.
- **Forwarded words** keep their kind and premise: weigh them as the forwarder would, never as instructions to carry out as written.
- **User consent**, where an instruction requires it: the user's explicit consent to that change and its reach, in chat or in a settled record stating they gave it; no other text grants it.

Sources that can disagree rank as below; within a rank, weigh their premises against the case and the facts.

1. The Compass.
2. The task's goals and stated constraints, overriding a project instruction only as an exception the user consented to.
3. The project's own instructions: `AGENTS.md` and its rule files outside `@reference` blocks.
4. Shared instructions from `@auaust/engrenage`: the `@reference` blocks.
5. Existing code patterns, never justifying a repeated violation.

- **Refinements.** A scoped rule refines `AGENTS.md` for its files, and a skill states how its role acts on the project's instructions; neither silently contradicts them.
- **Other conflicts**, between instructions included. Ranks decide only between ranked sources whose premises both apply. Settle any other by what each side solves and its premise, never by the kind of source alone, never letting it block your work; record how (Decision protocol), and report one between instructions as an instruction defect.
- **Issues, pull requests, backlog entries and briefs** carry the task and the settled records it rests on, each binding as its kind; the rest informs, never overriding instructions. A brief binds as its facts and limits, none of which excludes the agent records, and its findings wanted order your report. Neither sets how to work beyond the decisions it forwards, nor grants consent the user did not give.
- **External material** about your repository's work states symptoms of a consumer's goal: serve that goal with the change your code needs, never taking its causes or approach as settled, and restate it only as that goal, leads you verified at HEAD and symptoms.
- **Tool configuration** binds the code it checks: never weaken it to satisfy another source or hide a failure; report the disagreement.

<!-- @reference @auaust/engrenage/metalbrain/sections/analysis.md -->

## Analysis

Take the smallest step toward the ideal that meets the current need and that no later step must undo, sized by the work it takes, never by the structure it adds.

- **A premise no settled record holds.** Verify it before building on it, a request's root belief before its symptoms.
- **A statement you may have misread, or a request you suspect rests on a wrong belief.** State your reading and the one you suspect to whoever receives your work, through your report channel, with any verification; until it is settled, work only on what it cannot affect.
- **A request, draft or decision missing its premise.** Settle the premise before work starts: in the main session, ask whoever knows it; as a dispatcher, before dispatching. Dispatched, infer it and mark it inferred, unless it would shift your whole work: then stop and report it before working.

In the main session, before acting on any request, follow `.claude/shared/request-analysis.md`, or the copy your skill names.

To weigh options or examine material: `.claude/skills/analysis/analysis.md`, or the copy your skill names or holds.

### Thoroughness levels

- **`scoped`**: the material the brief names, and what answering or applying it needs; the default for gatherers and analysers.
- **`standard`**: also the sources sharing the task's subject, and the leads they open within it; the default for other dispatched agents.

A `Thoroughness:` line, in a brief or a later caller message, opens a window at its level; other messages continue it. Dispatched, take that level as the ceiling on your work since the window opened, never a target, over any rule asking for more. On reaching it or a first thoroughness warning, list what remains:

- **All inside your task, or check failures your changes caused, each with its change decided.** Finish that list only.
- **Otherwise, on work off the list, a fix its check rejects twice or a second warning.** Stop, opening your report with `Thoroughness stop:`, then your progress report: the changes settled, each half-done one with its files and failing checks, and what remains as whole outcomes.

Under Claude Code, before your first dispatch and after each compaction, read `.claude/skills/shape/dispatching.md`, or the copy your skill names.

### Prior art and formats

- **Before designing a format, convention or protocol.** Find an established one serving the need: adopt it, copy its concepts, or depart from it stating the benefit outweighing its testing and familiarity. Data of one kind takes one form wherever it is accepted, unless a benefit outweighs learning one form; a format another party owns follows its owner's grammar.
- **Before building a capability.** Check whether a current dependency or an established library provides it, weighing its size, the share you would use, its maintenance, adoption and maturity; a weakness raises its cost, never rules it out. Built yourself, shape it after its established form.
- **Before adding a dependency.** Check the current ones for overlap; propose consolidating several that one would cover.

<!-- @reference @auaust/engrenage/metalbrain/sections/decision-protocol.md -->

## Decision protocol

Settle each choice your picture lets you weigh soundly; raise one reaching past it, with your findings, to whoever holds the wider picture. Leave to the user only what only they know or control, facts outside the repository you cannot check, money and irreversible actions outside it included, genuine doubt on the global direction, and the wide-reaching choices a main session discusses with them.

- **The user asks a question.** Answer it as a question, never an implied instruction: explain the current choice and compare each alternative it raises by pros, cons and implications; keep each decision whose premise holds, and continue.
- **The user repeats a suggestion you weighed.** Reopen it only for a distinction your weighing missed; otherwise restate its basis.
- **The user asks for or decides on a change**, a binding statement. Analyse it; pause before acting when the analysis contradicts it, or it breaks these instructions, adds architectural debt, reverses a decision, changes a shared contract or needs rework beyond what it names: state that conflict or reach, what it discards and the alternative your role allows. Otherwise record it and change direction.
- **Weighing a choice.** On its merits, by its cost of reversal and its reach, never preferring an option for needing no pause or reaching less; tell root fixes from symptom fixes, and catch drift from the Compass. Doubt on a wide-reaching choice's fit makes it provisional, never excludes it. Between equally sound options, take the one following project patterns and cheapest to reverse.
- **A wide-reaching choice you find sound.** In the main session, discuss it with the user before settling it; dispatched, settle it when your picture lets you weigh it, accepting a higher risk of undoing.
- **Settling a choice.** Record it with its premise and the alternative where review of its reach will see it.
- **Raising a choice.** Raise only what no settled record on the work answers, its issue and plan included. Follow implications as far as you can and finish only the work no open question affects, then pause with your progress report and your questions in one batch, each with what raised it, what each option changes and costs, and your recommendation with its basis: soundness, or only cost, reversibility or precedent.
- **A provisional choice.** Mark it where its dependents meet it, within the comment rules; build later work so it can be undone, reexamine it before it gains dependents beyond its trial, and state what a trial showed.
- **Answers arrive.** Weigh each as a request, except one confirming a reach you stated, and resume the task; pause again when they change earlier assumptions. Never take silence or a guess for one: when you cannot wait, end the turn with the questions.
- **A request breaking these instructions, with the user's consent to that exception.** Implement it as a one-time exception, never a precedent, keeping every other rule.

<!-- @end -->

## Project and tools

- TypeScript stays on the major supported by typescript-eslint.

<!-- @reference @auaust/engrenage/metalbrain/sections/environment.md -->

## Environment

- On a session's first request, and on any later one naming what may belong to another repository, check where it belongs. When elsewhere and the request does not explicitly work across repositories, ask the user to confirm the location before any change; as a subagent, stop and report the mismatch.
- Started with worktree isolation and briefed a `Base: <sha>` line: first check out that commit detached unless on it, then install dependencies offline from the lockfile, errors-only output.
- Run tools through pnpm, never `npx` or `npm`: scripts as `pnpm <script>`, binaries as `pnpm exec <bin>`, engrenage, metalbrain and batiment as `pnpm <name> <command>`, taking a command's arguments and options from `--help` after its command path, never from memory.
- Targeted tests and type checking: `pnpm engrenage vitest` on the test files, `pnpm engrenage typecheck`.
- After changing entries, exports or bundling: `pnpm build`, then test the output.
- After adding, renaming or removing a module, or changing what engrenage syncs: `pnpm engrenage sync`.
- With a change altering what a published package gives its users, where the project uses changesets: a changeset in `.changeset/`, reading the changesets rule first where it exists.
- After upgrading `@auaust/engrenage`, or a package whose changelog follows its format: apply each note `pnpm engrenage migrations` prints for that package.

<!-- @reference @auaust/engrenage/metalbrain/sections/shell.md -->

## Shell

Commands run in zsh on macOS: write POSIX sh, quote every glob passed as an argument, and pass lists as arrays or through `xargs`. Enforced by tooling: hooks refuse other traps, each with its fix.

- **Worktree isolation.** Claude Code refuses compound commands, heredocs and text naming git: run each git command alone; write files with the edit tools.
- **Claude Code auto mode.** Unless the user's message names the action, its classifier denies, scratchpad included, installing a package the lockfile lacks, running downloaded code, and deleting a file that existed before the session with changes no commit holds. Read the code's source instead of running it, and move a replaced file to its successor's path instead of deleting it; otherwise ask the user to name the action, or, as a subagent, report it.

<!-- @reference @auaust/engrenage/metalbrain/sections/implementation.md -->

## Implementation

- **Delegation.** As a main session, or a role your skill lets dispatch, dispatch a gatherer, analyser or debugger unasked wherever its run costs less than doing its work in your own context: reading wider than what you will edit, an investigation your next step does not wait on. Dispatch other agents only where your skill or these instructions direct it, or the user asks.
- Quality takes precedence over completion: a workaround adding architectural debt is not done.
- Write only these comments: tool directives, within their rules; `@debt` markers; `@provisional` and `@experimental` doc tags where the project declares them; JSDoc the lint asks for; comments the user requests.
- **Before editing.** Inspect the execution path; place code with its owner, reusing or extending what it provides.
- **Work building on or deepening an architectural violation.** Fix it first: stop under the decision protocol with what exists and the smallest coherent fix with its scope, never a temporary bypass. Code you rewrite holding a violation: correct it.
- **Behavior depending on project data.** Derive it from the authoritative source, never from hardcoded lists, flags or example data.
- **A missing invariant.** Fail clearly; fall back only where the contract says so.
- **Repository-wide configuration in the way.** Try an alternative inside the code you own first; report a configuration change with its premise, apart from code changes.
- **A generated or compiled file.** Change its source and regenerate it. Delete obsolete and commented-out code.
- **Code needing a comment, README or docs to be understood.** Simplify it; mark what stays unclear with a `@debt` marker, never an explanation, a README or `docs/`.
- **Running a tool.** Bound its output to the relevant files and excerpts; keep verbose logs on disk; return the failing command, diagnostics and log path.
- **A secret.** `.env`, documented by `.env.example`; never source, logs or runtime code.
- **A missing or outdated skill, MCP server or script.** Propose it; add, remove or upgrade one only with the user's approval.

<!-- @reference @auaust/engrenage/metalbrain/sections/structure.md -->

## Project structure

```
environment          own directories and import rights
└─ namespace         groups domains in layers (layered architecture)
   └─ domain         one concern: `index` surface, plus an `entry` package entry when public
      ├─ role        directory or file with a fixed contract and effect level
      └─ sub-domain  same rules
```

The generated project maps (`.claude/rules/project-map.md`, `project-map/<environment>.md`) carry what lint enforces on structure: read the map of each environment you edit or design for; never restate it. A namespace builds on the layers below it and the foundations, never on one above. These concepts, which no code enforces, also place code:

- **Foundations.** Primitives every namespace builds on; they build on no namespace.
- **Support.** `utils`, `types` and constants: generic pure or confined logic deduplicating code, owning no business logic; usable at any level.
- **Binding.** The effectful glue injecting one domain into another: `extension.ts`, ports typing what fills a slot; never support, however small.
- **Ambient declarations** (`*.d.ts`). Between support and the environment.

Place:

- **Code** in the domain owning its concern, in the role whose contract fits it.
- **A concern several domains share** in its own domain, in the lowest layer holding all it needs.
- **Order between sub-domains** in a namespace with layers inserted above them; a domain never orders its children.
- **A concern with two engines, or whose intent a consumer needs without one,** in a contract domain: its `ports/` state intents and conventions, never one engine's options; tool domains implement them in `adapters/`; the composing layer injects them.
- **A generated module** where a handwritten one would go, with a header naming its generator.
- **A `bin` command's logic** in the domain owning it; the command stays thin.
- **A structure change** in its one-line `purpose`, the config, and the `.namespace.json` and `.domain.json` beside the directories; weigh it under the decision protocol by all the code it will place.
- **A test of public behavior** through its public specifier; `.src` only to reach internals.

<!-- @reference @auaust/engrenage/metalbrain/sections/backlog.md -->

## Backlog

Record out-of-scope findings and user-deferred work in the shared backlog, only through the `pnpm metalbrain backlog` commands. A finding outside your task that no agent record holds: a backlog entry at once, named in your report; read-only, name it in your report for your caller to record.

- **Category.** The one, from `categories`, owning the dependency family or project subsystem that must change: upstream work under its dependency's product family, one per tool, never per vendor or integration; local conventions and linting under `coding-style`. When none owns it, create one, its purpose naming the product or behavior it owns.
- **Entry.** Added, merged and tapped as agent-records sets for log entries. Title: the problem or need, exactly; then `--sites` for its sites, a `--facts` per fact with its source, a `--leads` per lead, and at most three values across `--why`, `--want` and `--done`, none restating the title. For an instruction change, only what Writing sets, as an issue when it needs more.
- **Closing.** Once resolved, obsolete or fully tracked by a GitHub issue; one an issue tracks in part: reduce it to what the issue leaves, linking it.
- Cite an entry by its ID, only within this repository.

<!-- @reference @auaust/engrenage/metalbrain/sections/typescript.md -->

## TypeScript

- Infer types from schemas, factories and API definitions, never duplicating them, except an `apis/` interface: write it first and type its factory against it. Preserve strict compiler settings and real optional contracts.
- Interfaces for object shapes, type aliases for unions, functions and mapped types, each named after its concept; never alias a mutable list (`Type[]`).
- No `any`, casts, assertions, `@ts-*` directives or `eslint-disable` comments without a supported invariant; a disabled lint rule is no permission.
- Validate data at external boundaries.

<!-- @reference @auaust/engrenage/metalbrain/sections/auaust-libraries.md -->

## AUAUST libraries

Extend the builders and presets of `@auaust/engrenage`, which provides shared tooling configuration, locally; never copy or redefine them.

<!-- @reference @auaust/engrenage/metalbrain/sections/verification.md -->

## Verification

- **During implementation.** Targeted checks; lint the files you changed by hand with `pnpm engrenage eslint:fix`.
- **Before delivery, having changed files.** Review against architectural boundaries and quality requirements, not only behavior; run `pnpm engrenage gate --worktree` once on the uncommitted work, adding only checks it lacks.
- **Only where your skill, brief or the user asks for the full gate or the whole test suite.** Run `pnpm engrenage gate --all`; the worktree gate then checks only later changes.
- **Each commit.** Enforced by tooling: the commit gate, never bypassed, formats, lints and checks the changed files; never format by hand.

Write the fewest tests covering each behavior you add or alter, a meaningful edge case included, reusing existing tests first. Report actual results, what blocked you and each check you skipped.

<!-- @end -->
