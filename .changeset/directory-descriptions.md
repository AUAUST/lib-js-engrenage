---
"@auaust/engrenage": minor
---

- Add directory descriptions to what the generators of the `agents.rules` slot return: a name, the globs of the directories described and a finished Markdown text, typed as `DirectoryDescription` in `future/metalbrain/instructions`
- Remove! the `project-map`, `environment-map` and `foreign-map` directives of instruction files
  Migrate: Replace each block of these directives in your instruction files with a link to the map `engrenage sync` writes: `.claude/rules/project-map.md`, or `.claude/rules/project-map/<name>.md` for one environment or foreign namespace.
