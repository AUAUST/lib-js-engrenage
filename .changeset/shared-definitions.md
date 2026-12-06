---
"@auaust/engrenage": minor
---

- Add! a Definitions section to the shared agent instructions, giving each special-meaning term one meaning that the other sections and skills refer to
  Migrate: add `<!-- @reference @auaust/engrenage/metalbrain/sections/definitions.md -->` and `<!-- @end -->` after the Compass block of `AGENTS.md`
- Change handoffs to resume prompts deferred to a later session, written to files under `.ai/handoffs/`, holding the session's findings that leave work open
- Change split handoffs to one file per role, each carrying only what that role can handle, and one file for what fits no role
- Add resume prompts, the chat text the user sends after compacting a session
- Change the decision protocol to name the scope a role weighs choices in its picture, keeping context for what a session has loaded
- Change the issues rule's Outcome section to Applying, keeping outcome for the end state a change delivers
- Add to the Analysis section looking for a design's established shape before designing it, and one form per kind of data
- Add to the instruction-writing skill handing rare cases to tool checks and generalising step-by-step paths into principles
