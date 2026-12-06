---
paths:
  - .changeset/**
---

<!-- @reference @auaust/engrenage/metalbrain/rules/changesets.md -->

# Changesets

## Changeset format

The gate checks each changeset against this section's summary shape and conventions:

```md
- <Verb> <change, imperative>
  Migrate: <action>
- <Verb>! <breaking change>
```

| Verb        | Change                                                                           |
| ----------- | -------------------------------------------------------------------------------- |
| `Add`       | A new capability                                                                 |
| `Change`    | A change to existing behavior, a rename, replacement or new requirement included |
| `Deprecate` | A capability kept for now and set to be removed                                  |
| `Remove`    | A capability removed                                                             |
| `Fix`       | A bug fixed                                                                      |
| `Secure`    | A vulnerability fixed                                                            |

| Bump    | Applies to                                                               |
| ------- | ------------------------------------------------------------------------ |
| `major` | From `1.0.0`, each breaking change. Only on the user's explicit decision |
| `minor` | Below `1.0.0`, each breaking change                                      |
| `patch` | Below `1.0.0`, every other change                                        |

A changeset bumping a package to the bump its breaking changes take holds a `<Verb>!` line, and one holding a `<Verb>!` line bumps a package to at least that bump.

A `Migrate:` note holds at most 50 words, code spans and paths included, and 5 numbered steps.

## Not checked by tools

- Write each user-facing change as its own line, stating what changes for the package's users, without implementation detail; never join two changes in one line.
- Mark each breaking change `!`, each change holding a `Migrate:` note included.
- Give a change a migration note (`Migrate:`) only for a concrete action a consumer must perform that neither sync nor the automations that always run perform, never for running a command every upgrade already runs. A migration past the note's caps: split the change into smaller changes, a line each.

<!-- @end -->
