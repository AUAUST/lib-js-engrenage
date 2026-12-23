import { boolean, string } from "valibot";

import {
  effectGlobalsSchema,
  effectLevelsSchema,
  effectRanksSchema,
} from "#batiment/effects";
import { declare, declareObject, unset } from "#foundation/options";

export const structureSchema = declareObject(
  {
    effects: declareObject(
      {
        levels: declare(effectLevelsSchema, {
          description: "Effect levels, purest first, compared by index, each a default level's name or `{ name, purpose }`, the purpose project maps describe it by. They must contain `pure`, `printing`, `confined`, `observing` and `effectful` in that order and may add custom levels, each with its purpose, anywhere around them.",
          optional: unset(
            "`pure`, `printing`, `confined`, `observing`, `effectful`",
          ),
        }),
        // @debt the `modules` ranks, keyed by import specifier and ranking exports, describe JavaScript modules, unlike the level scale and the role ceilings, until the language port splits them out (#740, #684)
        modules: declare(effectRanksSchema, {
          merge: { kind: "tree" },
          description: "Levels of external modules, as a record of specifier glob to entry. A `node:` key also ranks its bare specifier. An entry is a level or `{ level, evaluation?, symbols?: { [memberPath]: level } }`, each member path an export name followed by the dotted members below it; `symbols.default` ranks the default export. An export or a member below it takes the level of the longest member path starting it that an entry lists in `symbols`, the first entry listing it winning, configured entries before the shipped table, else the level of the first entry matching its module, an exact specifier before any glob, else `fallback.packages`. A member invoked through a namespace import takes its export's level. A module evaluates at the `evaluation` of the first entry stating one, configured entries before the shipped table, else at the purest level; a module nothing ranks evaluates at `fallback.packages`.",
          optional: unset("none, so only the shipped table applies"),
        }),
        globals: declare(effectGlobalsSchema, {
          merge: { kind: "tree" },
          description: "Levels of globals, as a record of a global's name or dotted member path to entry, ranked before the bundler's and the host's tables. An entry is a level, `{ level, symbols?: { [memberPath]: level } }`, or `{ unit, member? }` standing for a module entry or a member of it. A member path takes the level of the longest key or `symbols` member path starting it.",
          optional: unset(
            "none, so only the bundler's and the shipped tables apply",
          ),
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
              description: "Level of what a package declares that nothing else ranks: an external module.",
              optional: unset(
                "none, so unranked external modules are unchecked",
              ),
            }),
          },
          {
            description: "Levels of what nothing else ranks, by who declares it. A global TypeScript's libraries or a package declares takes neither.",
            optional: true,
          },
        ),
      },
      {
        description: "Effect levels of roles and of the external modules and globals they use, shared by every environment.",
        optional: true,
      },
    ),
    internals: declare(boolean(), {
      description: "Whether every domain exposes its index under `<subpath>/internals`, with no stability guarantee.",
      optional: { value: false },
    }),
  },
  {
    description: "Structure settings shared by every environment.",
    optional: true,
  },
);
