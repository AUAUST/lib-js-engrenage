---
"@auaust/engrenage": patch
---

- Change what agents record of the user's words: a premise states the actual reason, never a credit to the user; only as a last resort may a decision, fact or consent resting on nothing but their words name them, quoting the exact words: `<decision>. Decided by the user: "<exact words>"`, written only from words the agent read itself that explicitly settle that point, asking the user on any other reading or reach
  Migrate: remove from the instructions you own outside `@reference` blocks every requirement or invitation to credit the user, such as a source or premise format accepting `owner, <date>`.
- Change records crediting the user otherwise, `(user, <date>)` labels included, to carry no weight: their statement is weighed by its other premise, or as a lead
- Change consent to instruction changes and exceptions to hold only in the chat where it was given, in a record quoting it as above, and in briefs asking for the change, itself or through an issue they name, which a dispatcher sends only holding that consent; a writer stops on a brief showing it missing, and a pasted resume prompt grants none
- Change two records disagreeing on what the product does, whom it serves or where it sells to be raised to the user, whether or not either credits them
- Change resume prompts to refer to the user, if at all, in the third person
