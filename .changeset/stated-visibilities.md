---
"@auaust/engrenage": minor
---

- Change! `github.repositories` to state each repository's visibility, metalbrain receiving only those stated
  Migrate:
  1. Write each entry as `{ repository: "<owner>/<repo>", visibility: "private" | "public" }`.
  2. Add the current repository and each same-scope dependency agents reference.
  3. Upgrade `@auaust/metalbrain` to `^0.2.0` in the same install.
- Add! commit gate refusal of messages disclosing a repository not stated public, in projects on `@auaust/metalbrain`
- Remove! `metalbrain:rename` command, and sync's refusal of references it renamed
- Remove! `metalbrain` program, `@auaust/metalbrain` alone providing it
- Remove! commit gate hints on related backlog entries, and default refusal of `.ai/` drafts, handoffs and reports, in projects without `@auaust/metalbrain`
- Remove! `agents.runtimes` entry of `@auaust/metalbrain/claude`, and `agents.instructions` and `agents.rules` ones of `@auaust/metalbrain/planning`, metalbrain registering its own
  Migrate: remove from `extensions` each choice naming one.
