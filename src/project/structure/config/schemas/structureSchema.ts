import { effectsSchema } from "#batiment/effects";
import { internalsSchema, moduleRanksSchema } from "#batiment/typescript";
import { declareObject } from "#foundation/options";

export const structureSchema = declareObject(
  {
    effects: declareObject(
      {
        ...effectsSchema.entries,
        modules: moduleRanksSchema,
      },
      {
        description: "Effect levels of roles and of the external modules and globals they use, shared by every environment.",
        optional: true,
      },
    ),
    internals: internalsSchema,
  },
  {
    description: "Structure settings shared by every environment.",
    optional: true,
  },
);
