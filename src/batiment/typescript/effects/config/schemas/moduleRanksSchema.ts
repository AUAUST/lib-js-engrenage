import { unset } from "@auaust/nexus/options";

import { effectRanksSchema } from "#batiment/effects";
import { declare } from "#foundation/options";

export const moduleRanksSchema = declare(effectRanksSchema, {
  merge: { kind: "tree" },
  description: "Levels of external modules, as a record of specifier glob to entry. A `node:` key also ranks its bare specifier. An entry is a level or `{ level, evaluation?, symbols?: { [memberPath]: level } }`, each member path an export name followed by the dotted members below it; `symbols.default` ranks the default export. An export or a member below it takes the level of the longest member path starting it that an entry lists in `symbols`, the first entry listing it winning, configured entries before the shipped table, else the level of the first entry matching its module, an exact specifier before any glob, else `fallback.packages`. A member invoked through a namespace import takes its export's level. A module evaluates at the `evaluation` of the first entry stating one, configured entries before the shipped table, else at the purest level; a module nothing ranks evaluates at `fallback.packages`.",
  optional: unset("none, so only the shipped table applies"),
});
