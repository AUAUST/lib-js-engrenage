---
"@auaust/engrenage": patch
---

- Accept a draft as `<slug>`, `new-<slug>` or `#{new-<slug>}` in `metalbrain planning issue check` and `publish`
- Refuse a slug made only of digits in `metalbrain planning issue create`
- Print the issue's gist before its comments in `metalbrain planning issue read --comments`
- Judge **Provides** lines in `publish` against the local drafts `check` reads
- Skip **Provides** lines whose plan is not local in `check` and `publish`, printing an info line naming the issue it is above
