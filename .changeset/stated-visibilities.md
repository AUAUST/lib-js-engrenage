---
"@auaust/engrenage": minor
---

- Remove! engrenage's copy of metalbrain, its `future/metalbrain` entries and texts, for `@auaust/metalbrain`
  Migrate: where agent files hold `@reference` blocks but `package.json` lacks `@auaust/metalbrain`, before installing this release:
  1. Install `@auaust/engrenage` at `0.33.2` exactly.
  2. Apply what `pnpm engrenage migrations --from <former version>` prints, 0.33.0's notes included, installing `@auaust/metalbrain` at `^0.1.0`.
  3. Commit.
- Change! `github.repositories` to state each repository's visibility, metalbrain receiving only those stated
  Migrate: in this order, as hooks reading a refused config check nothing:
  1. Before installing, remove `github.repositories`.
  2. Install both `@auaust/engrenage@^0.34.0` and `@auaust/metalbrain@^0.2.0` in one command.
  3. Restate each entry as `{ repository, visibility: "private" | "public" }`.
- Change! metalbrain to know the visibility of the repositories `github.repositories` states alone
  Migrate: add the current repository and each same-scope dependency agents reference.
- Add! commit gate refusal of messages disclosing a repository not stated public, in projects on `@auaust/metalbrain`
- Remove! `metalbrain:rename` command, and sync's refusal of references it renamed
- Remove! `metalbrain` program, `@auaust/metalbrain` alone providing it
- Remove! commit gate hints on related backlog entries, and default refusal of `.ai/` drafts, handoffs and reports, in projects without `@auaust/metalbrain`
- Remove! `agents.runtimes` slot, `agents.preferred` accepting the agents engrenage and `@auaust/metalbrain` recognise
  Migrate: before installing, remove from each extension its `agents.runtimes` entries, whose agent files nothing writes any more.
- Add! `@auaust/metalbrain` as an optional peer, from 0.2.0 on
- Remove! `agents.instructions` and `agents.rules` entries of `@auaust/metalbrain/planning`, metalbrain registering its own
  Migrate: before installing, remove from `extensions` each choice naming one.
- Change! metalbrain's lint pack, sync targets, Claude settings and init steps to run only in projects on `@auaust/metalbrain`, its `eslint.packs` entry moving to the extension `@auaust/metalbrain/package`
  Migrate: before installing, remove from `extensions` each `eslint.packs` choice of `@auaust/metalbrain`; after, restate it under `@auaust/metalbrain/package`.
- Change! sync to fail, naming `@auaust/metalbrain`, where an agent file holds a `@reference` block and the package is absent
- Change! `agents` and `github` to accept engrenage's own options only: `agents.preferred`, `agents.attribution`, `agents.instructionFiles` and `agents.gate`, `github.repositories`, `github.workflows` and `github.testShards`
  Migrate: before installing, remove every other; projects on `@auaust/metalbrain` state them in `.config/metalbrain.ts` already.
- Remove! `@auaust/metalbrain/planning` extension, its `state.github` file moving to `@auaust/metalbrain/package`, located wherever `package.json` names a GitHub repository
  Migrate: before installing, drop it from each extension's `requires`.
