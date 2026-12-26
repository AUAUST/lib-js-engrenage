---
paths:
  - "data/metalbrain/**"
---

# Agent fragments

- `data/metalbrain/` holds the fragments engrenage contributes: AGENTS.md sections in `sections/`, rules in `rules/`.
- Frontmatter holds only `title` and `description`; category, selection, condition, `paths`, invocation and agent go in the `agents.instructions` entry, in `src/tools/metalbrain/constants.ts` or `src/project/structure/constants.ts`.
- A `<!-- @extension <name> -->` or `<!-- @file <path> -->` block, closed by its own `<!-- @end -->` and never nested, keeps its text only while that extension is active or that project file exists.
- Keep every fragment project-agnostic.
- After changing a fragment, run `pnpm engrenage sync agents`.
