import { string } from "valibot";

import { declareManagedList } from "#foundation/options";

export const packageScriptsSchema = declareManagedList(string(), {
  description: [
    "Scripts sync writes into `package.json`, each owning its entry: sync overwrites a different value under its name and removes an unlisted entry equal to the value the installed tools give its name.",
    "`false` leaves every script to the file; an `exclude`d name is left as it is; a name no installed tool contributes runs `engrenage <name>`.",
  ],
  explain: "every script the installed tools contribute",
});
