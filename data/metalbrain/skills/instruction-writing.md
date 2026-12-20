---
title: Instruction writing
description: Turn a request about agent instructions, in whatever form it arrives, into the instructions it implies, grounded in current model guidance, and read them as each target agent would before reporting; or audit instructions for conflicts, gaps and misplaced rules without changing them. Use for every change to instructions that determine agent behavior, and for audits of them.
---

# Instruction writing

Turn a request about agent instructions into the fewest instructions making every agent reading them behave as it implies. Each word kept costs every agent loading it, unseen. `§…` names this skill's sections.

- **Read-only brief, or an audit asked.** Audit mode: edit no instruction source.
- **An end state the user consented to.** Write mode: edit whatever instruction source it needs, plus the changeset the Environment table requires for a published package; dispatched, your dispatcher commits your diff.
- **Neither.** Stop and report it, never inferring consent.

## Request

- Read it as a bug report: its cases, examples, proposed wording and files show its concern, never the rule, its reach or its text. Apply each point the user fixed as decided, at the strength they gave it.
- Name the concern, the behavior wanted, and the agents and situations it reaches; derive the most general rule deciding them all, from which each case given follows without being named.
- In scope unasked, in every source you read: each example, enumeration, duplicate and special case a general rule could replace, and each concept several rules share without a name.
- Readings leading to different behavior, or a cleanup changing behavior the end state does not settle: finish the work neither affects, then ask whoever sent the request.

## Process

Analysis method:

<!-- @shared-file analysis.md -->
<!-- @end -->

<!-- @shared-file request-analysis.md -->
<!-- @end -->

Model facts:

<!-- @skill-file model-facts.md -->
<!-- @end -->

Placement and form:

<!-- @skill-file drafting.md -->
<!-- @end -->

Audit mode:

<!-- @skill-file audit.md -->
<!-- @end -->

Dispatch gatherers to locate every source on a subject and analysers to find overlaps and conflicts between sources, unasked, wherever that costs less than reading them yourself; derive and write each rule yourself.

1. **Inventory.** Find every source agents reach on the subject, hook and lint messages and fragment sources included, and each fact's owner. Read the instruction-lapse entries on the subject and those your brief names: each is a case the result must serve. Read whole each file you edit or audit, and each file it includes.
2. **Diagnose.** List each catch and each gap: a case no rule covers, a rule one of two parallel sources lacks, a term two sources define differently. Audit mode: finish by `audit.md` and stop.
3. **Models.** When the model facts miss a model the agents run or were checked over 90 days ago, refresh them from its vendor's current prompting guidance, or report what you found where you cannot edit them. Write only what they show produces the behavior.
4. **Generalise.** A list of situations marks a missing definition: find the criterion deciding its members, with the rules beside it that the same criterion decides. Define it once, where every agent using it loads it, then delete each rule it decides, keeping only what a role adds.
5. **Draft, deleting first.** Replace each text whose concern your change takes over, and delete or shrink each rule tooling enforces (`drafting.md` › Form); add only what the behavior still lacks, by `drafting.md` and §Wording. Never cut a trigger, condition, exception, scope or decided point some agent acts on: diff against the previous version and account for each removed rule as merged, moved or dropped on purpose. Resolve each conflict in the same change, proposing a check where it can recur.
6. **Growth.** Strike each clause you wrote, restoring only what a target goes wrong without in a case your sources show. Run `pnpm engrenage sync`. Bring each rule you changed and each role to at most its words before your change. Either grows, a role's cap rising, only when you can name the case every shorter draft gets wrong and why no rule the role loads can be generalised or cut instead. A changeset for shared instructions growing roles says so.
7. **Hints.** Run `pnpm metalbrain agents hints`, with `--base <sha>` when briefed one, and rewrite each line you wrote whose hint holds a form §Wording bars.
8. **Cold read.** For each target agent, read only what it has loaded when the rule should fire, its brief included. Rewrite until a cold read finds no catch.

## Catches

- **Ambiguity.** A hedge, or a term, quantifier, time or scope with two readings leading to different behavior.
- **Conflict.** A contradiction within your text or with an inventoried rule (`analysis.md` › Passes › Contradictions).
- **Unreached or misplaced.** Loads after it must act, never for some target, or for agents that never act on it (`drafting.md` › Placement).
- **Overreach.** Fires beyond the situations meant, is worded so strongly the model overapplies it, or carries one role's premise, limit or mode where it does not hold.
- **Unbounded.** Fan-out, batching, waiting or retries without a stop where time or cost can grow.
- **Lossy.** A cut §Process, step 5, bars.
- **Excess.** Text without which a target holding the rule's purpose and criterion still acts right, a procedure's steps included.
- **Wording.** Text §Wording bars, or a fact or check value restated from its owner.

## Wording

Refines the Writing section for instructions.

- Write each rule as its trigger and the behavior it produces, without words its heading, column or list states.
- State which situations a rule reaches by the criterion deciding them, never by examples or an enumeration, whose entries agents take as its whole reach; list only what no criterion decides.
- Show a format, code convention or command by its shortest sample or template, in place of the prose describing it.
- Give at most one reason clause per rule, only where it changes what an agent does in a situation the rule leaves unstated.
- Keep the strength and reach a rule's source gives: a recommendation never becomes a mandate, and an exception you would add goes in your report instead.
- Merge a rule into any rule sharing its trigger or action; name each concept by one term across every source.
- Define a skill's role by what its agent does and its own scope's limits, never by contrast with another role; a description's trigger exclusions and naming an agent to hand work to are no contrast.

## Report

- Words before and after per role, and for each rule or role that grew, the two names §Process › Growth asks for.
- Each file changed with the behavior each target agent now gets; each rule added with the failure it prevents; deliberate drops; each catch or gap left unresolved with why; proposed checks, backlog entries and refreshed facts.
- Unless your brief applies a review's findings, end your final message with `Review suggested: series <parent issue>` when your brief says your change ends a series or your issue is its parent's last open sub-issue changing instructions; otherwise with `Review suggested: large` when it rewrites rules in two or more source files or a whole section.

<!-- @shared-body dispatched.md -->
<!-- @end -->
