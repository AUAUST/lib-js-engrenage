---
title: Environment
description: Run the project's tools.
---

## Environment

- Run tools through pnpm, never `npx` or `npm`: scripts as `pnpm <script>`, binaries as `pnpm exec <bin>`, engrenage, metalbrain and batiment as `pnpm <name> <command>`, taking arguments from `--help` after the command path, never from memory.
- After changing entries, exports or bundling: `pnpm build`, then test the output.
- After adding, renaming or removing a module, or changing what engrenage syncs, agent instructions included: `pnpm engrenage sync`.
- With a change to what a published package gives its users, where the project uses changesets: a changeset in `.changeset/`, by the changesets rule where it exists.
- After upgrading `@auaust/engrenage`, or a package whose changelog follows its format: apply each note `pnpm engrenage migrations` prints.
- For linked repositories, used from their local checkout: `pnpm engrenage link`.
- For code clones, where the project has jscpd: `pnpm engrenage jscpd`, or `pnpm engrenage jscpd:new <commit> --min-tokens 25` for those added since a commit.
- Before planning commits in another repository's checkout: `pnpm engrenage sync --check` in it. On an outdated migration record, its gate refuses every commit until its engrenage upgrade: plan that first, with all its migration notes and checks force.
