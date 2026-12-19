import { string } from "valibot";

import { declareManagedList } from "#foundation/options";

export const packageScriptsSchema = declareManagedList(string(), {
  description: [
    "Scripts sync writes into `package.json`, each owning its entry: sync overwrites a different value under its name and removes an unlisted entry equal to the value the installed tools give its name.",
    "The installed tools contribute their scripts, and one per scripts program, `engrenage run <name>`, run as `pnpm <name>`.",
    "`false` leaves every script to the file; an `exclude`d name is left as it is; a name no installed tool contributes runs `engrenage <name>`, run as `pnpm <name>`.",
    "To run a command of your own before or after a synced script, write it in `package.json` as `pre<name>` or `post<name>`, which pnpm runs around the script and sync keeps.",
    "Sync refuses pnpm's install lifecycle names, and a builtin pnpm runs in place of a script run as `pnpm <name>`.",
  ],
  explain: "every script the installed tools contribute, scripts programs included",
});
