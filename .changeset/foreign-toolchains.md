---
"@auaust/engrenage": patch
---

- Add `pnpm engrenage uv`, running uv with its arguments as given from the directory it is invoked in, available while an environment selects `python`
- Add a project map rule per `foreign` namespace, naming its languages, the engrenage commands running its tools with the need each serves, and the directories they run from
- Add the ignoring of `.venv` and `__pycache__` directories within each `foreign` namespace selecting `python`, through `.gitignore`'s `project` block
- Add the `languages.toolchains` slot, through which an extension lists the engrenage command running a tool of a language and the need it serves
- Add the `{ language }` extension activation, active while an active environment selects that language
