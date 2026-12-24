---
"@auaust/engrenage": patch
---

- Add a project map for each top-level namespace of a workspace, `.claude/rules/project-map/<workspace>/<namespace>.md`, linked from the overview with its import rights
- Change the project map to describe import categories by top-level namespace, such as `the src namespace's files`, no longer by environment
- Change the `structure` rule to name each project map by its top-level namespace, those of workspaces included, no longer by environment, and to leave when to read them to the `project-structure` section
- Change the `structure` rule to state that ambient declarations are never support, in place of "between support and the environment"
- Change the purpose of the `tsconfig` role, which the project map prints, to speak of the directory's files, no longer of its environments
- Change the project map's notation of an import alias from `#alias/…` to `<alias>…`
- Change the map of a workspace's foreign namespace to `.claude/rules/project-map/<workspace>/<namespace>.md`, apart from those of the same name in other scopes
- Fix the missing project map of a foreign namespace in a project without a structured namespace
