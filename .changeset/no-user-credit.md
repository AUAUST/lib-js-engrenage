---
"@auaust/engrenage": patch
---

- Change what agents record of the user's words: a decision's premise is the reason it was actually taken, uncredited even when the user gave it; only as a last resort, for a decision, fact or consent resting on the user's words alone, a binding chat statement included, may a record credit them, in the form `<statement>. <Decided|Stated|Consented> by the user: "<exact words>"[, answering "<question>"]`, written only from words the agent read itself that explicitly settle that point, or as a verbatim copy of a whole such record, any other reading or reach raised for the user
  Migrate: remove from the instructions you own outside `@reference` blocks every requirement or invitation to credit the user, such as a source or premise format accepting `owner, <date>`.
- Change records crediting the user otherwise, `(user, <date>)` labels included, to carry no weight: their statement is weighed by its other premise, or as a lead
- Change consent to instruction changes and exceptions to hold only in the chat where it was given, in a record quoting it as above, and in briefs asking for the change, itself or through an issue they name, which a dispatcher writes only holding that consent; a writer stops on a brief showing it missing
- Change two records disagreeing on what the product does, whom it serves or where it sells to be raised for the user, whether or not either credits them
- Change resume prompts to refer to the user, if at all, in the third person
