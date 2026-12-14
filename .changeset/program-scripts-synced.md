---
"@auaust/engrenage": minor
---

- Change! sync to write `"<name>": "engrenage run <name>"` for each scripts program, so `pnpm <name>` runs it, and to remove it with its program
  Migrate: rename each program sharing its name with a script an installed tool contributes.
- Change! sync to throw for a managed script named after a pnpm install lifecycle script, or after a pnpm builtin or alias that `pnpm <name>` runs instead of a program or appended script
  Migrate: rename each program or appended name sync refuses.
- Add script sets to the `package.scripts` slot, through which an extension contributes scripts known only at sync time, each run as `pnpm <name>`
- Add the `ScriptSet`, `ResolveScriptSet` and `SetScript` types to the extensions entry, for an extension typing the script sets it contributes
