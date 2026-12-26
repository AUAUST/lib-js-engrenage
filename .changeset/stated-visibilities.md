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
- Remove! agent files written for the runtimes extensions contribute to `agents.runtimes`, metalbrain writing those of its own runtimes alone
- Remove! `agents.runtimes` entry of `@auaust/metalbrain/claude`, and `agents.instructions` and `agents.rules` ones of `@auaust/metalbrain/planning`, metalbrain registering its own
  Migrate: remove from `extensions` each choice naming one.
- Change! metalbrain's lint pack, sync targets, Claude settings and init steps to run only in projects on `@auaust/metalbrain`, its `eslint.packs` entry moving to the extension `@auaust/metalbrain/package`
  Migrate: in `extensions`, state each `eslint.packs` choice of `@auaust/metalbrain` under `@auaust/metalbrain/package`.
- Change! sync to fail, naming `@auaust/metalbrain`, where an agent file holds a `@reference` block and the package is absent
