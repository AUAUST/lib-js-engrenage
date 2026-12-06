---
title: Changesets
description: Write release changesets.
---

# Changesets

<!-- @extension tools/changesets -->

## Changeset format

The gate checks each changeset against this section's summary shape and conventions:

```md
- <Verb> <change, imperative>
  Migrate: <action>
- <Verb>! <breaking change>
```

<!-- @changesets -->
<!-- @end -->

## Not checked by tools

- Write each user-facing change as its own line, stating what changes for the package's users, without implementation detail; never join two changes in one line.
- Mark each breaking change `!`, each change holding a `Migrate:` note included.
- Give a change a migration note (`Migrate:`) only for a concrete action a consumer must perform that neither sync nor the automations that always run perform, never for running a command every upgrade already runs. A migration past the note's caps: split the change into smaller changes, a line each.

<!-- @end -->
