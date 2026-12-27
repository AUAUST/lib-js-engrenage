import { string } from "valibot";

import { unset } from "@auaust/nexus/options";

import { effectGlobalsSchema } from "#batiment/effects/config/schemas/effectGlobalsSchema.ts";
import { effectLevelsSchema } from "#batiment/effects/config/schemas/effectLevelsSchema.ts";
import { declare, declareObject } from "#foundation/options";

export const effectsSchema = declareObject(
  {
    levels: declare(effectLevelsSchema, {
      description: "Effect levels, purest first, compared by index, each a default level's name or `{ name, purpose }`, the purpose project maps describe it by. They must contain `pure`, `printing`, `confined`, `observing` and `effectful` in that order and may add custom levels, each with its purpose, anywhere around them.",
      optional: unset(
        "`pure`, `printing`, `confined`, `observing`, `effectful`",
      ),
    }),
    globals: declare(effectGlobalsSchema, {
      merge: { kind: "tree" },
      description: "Levels of globals, as a record of a global's name or dotted member path to entry, ranked before the tables the host ships. An entry is a level, `{ level, symbols?: { [memberPath]: level } }`, or `{ unit, member? }` standing for a unit's entry or a member of it. A member path takes the level of the longest key or `symbols` member path starting it.",
      optional: unset("none, so only the tables the host ships apply"),
    }),
    fallback: declareObject(
      {
        project: declare(string(), {
          description: "Level of what the project declares or nothing declares that nothing else ranks: an import nothing resolves, and a global the project declares or nothing declares.",
          optional: unset(
            "none, so unresolved imports and the project's unranked globals are unchecked",
          ),
        }),
        packages: declare(string(), {
          description: "Level of what a package declares that nothing else ranks: an external unit.",
          optional: unset("none, so unranked external units are unchecked"),
        }),
      },
      {
        description: "Levels of what nothing else ranks, by who declares it. A global the language's own libraries or a package declares takes neither.",
        optional: true,
      },
    ),
  },
  {
    description: "Effect levels of roles and of the globals they use, shared by every environment.",
    optional: true,
  },
);
