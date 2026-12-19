---
paths:
  - "data/metalbrain/**"
---

# Agent fragments

- `data/metalbrain/` holds the shared fragments: AGENTS.md sections in `sections/`, rules in `rules/`, skills in `skills/`, agent file templates in `templates/`.
- A skill's supporting file, `skills/<skill>/<file>.md`, is reached from the skill with `<!-- @skill-file <file>.md -->`; a file several skills share, `shared/<file>.md`, with `<!-- @shared-file <file>.md -->` from each skill using it, or inlined with `<!-- @shared-body <file>.md -->`. Neither has frontmatter. A shared file names another by file name only, and each skill referencing it references that one too.
- Frontmatter holds only `title` and `description`; category, selection, condition, `paths`, invocation and agent go in the `agents.instructions` entry, the built-ins' in `src/metalbrain/instructions/builtins/constants.ts`.
- A `<!-- @extension <name> -->` or `<!-- @file <path> -->` block, closed by its own `<!-- @end -->` and never nested, keeps its text only while that extension is active or that project file exists.
- Keep every fragment project-agnostic.
- After changing a fragment, run `pnpm engrenage sync agents`, installing a new skill first with `pnpm metalbrain agents skills add <name>`.
