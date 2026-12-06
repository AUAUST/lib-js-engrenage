---
title: Changesets
description: Write release changesets.
---

# Changesets

<!-- @extension tools/changesets -->

## Changeset format

The gate checks each changeset against this section:

```md
- <Verb> <change, imperative>
- <Verb>! <breaking change>
  Migrate: <action>
- <Verb>! <breaking change>
  Migrate:
  1. <step>
```

<!-- @changesets -->
<!-- @end -->

## Not checked by tools

- Write each user-facing change as its own line, never two in one, stating what changes for users, without implementation detail.
- Mark each breaking change `!`, each change holding a `Migrate:` note included.
- Bump `major` only on the user's explicit decision.
- Give a change a `Migrate:` note only for a concrete action a consumer must perform that neither sync nor automations that always run perform, never for running a command every upgrade already runs. A migration past the note's caps: split the change into smaller changes, a line each.

<!-- @end -->
