<!-- @reference @auaust/engrenage/metalbrain/shared/steps-migration.md -->

# Steps migration

An open issue still holding **Steps** or `Checkpoint:` lines predates the issue-drafts rule's current shapes: `planning issue check` fails on it and no worker takes it.

Convert such an issue before any other edit to it or any dispatch of it, as a draft under the issue-drafts rule:

1. Under **Done when**, state what the **Steps** make true, as the rule's **Done when** row asks; keep each clause it already holds.
2. Move the code state the **Steps** verified under **Context** or **Leads**, as the issue-drafts rule › Bodies places it.
3. Add **Provides** only for what a Model section of the nearest plan expects from it.
4. A `problem`: keep what the **Steps** settled about the fix under **Fix**, and what they suspected under **Leads**, marked as such.
5. Delete the **Steps** and every `Checkpoint:` line, with the procedure they held.
6. Run `pnpm metalbrain planning issue check` on it until it passes.

<!-- @end -->
