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

- One line per user-facing change, stating what changes for users without implementation detail; `!` on each breaking change.
- Bump `major` only on the user's explicit decision.
- A `Migrate:` note only for an action a consumer must perform that neither sync nor an automation always run performs; split a migration past the note's caps into smaller changes, a line each.

<!-- @end -->
