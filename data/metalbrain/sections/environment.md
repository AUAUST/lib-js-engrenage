---
title: Environment
description: Check the session's location and run its tools.
---

## Environment

- On a session's first request, and on any later one naming what may belong to another repository, check where it belongs. When elsewhere and the request does not explicitly work across repositories, ask the user to confirm the location before any change; as a subagent, stop and report the mismatch.
- Started with worktree isolation and briefed a `Base: <sha>` line: first check out that commit detached unless on it, then install dependencies offline from the lockfile, errors-only output.
- Run tools through pnpm, never `npx` or `npm`: scripts as `pnpm <script>`, binaries as `pnpm exec <bin>`, engrenage, metalbrain and batiment as `pnpm <name> <command>`, taking a command's arguments and options from `--help` after its command path, never from memory.
- Targeted tests and type checking: `pnpm engrenage vitest` on the test files, `pnpm engrenage typecheck`.
- After changing entries, exports or bundling: `pnpm build`, then test the output.
- After adding, renaming or removing a module, or changing what engrenage syncs: `pnpm engrenage sync`.
- With a change altering what a published package gives its users, where the project uses changesets: a changeset in `.changeset/`, reading the changesets rule first where it exists.
- After upgrading `@auaust/engrenage`, or a package whose changelog follows its format: apply each note `pnpm engrenage migrations` prints for that package.
