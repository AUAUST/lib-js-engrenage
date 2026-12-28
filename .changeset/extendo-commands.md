---
"@auaust/engrenage": minor
---

- Change! commands an extension contributes to `cli.commands` to take the types of `@auaust/extendo` 0.3: one declared with 0.2 still runs but no longer type-checks
  Migrate: Where `package.json` declares `@auaust/extendo`, set it to `^0.3.0`, install, then apply what `pnpm engrenage migrations @auaust/extendo` prints.
- Change the help of a command group to detail only its direct subcommands, and to count the unavailable commands with the call listing them
