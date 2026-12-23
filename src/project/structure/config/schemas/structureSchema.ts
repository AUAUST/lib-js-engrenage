import { effectsSchema } from "#batiment/effects";
import { internalsSchema } from "#batiment/scopes";
import { declareObject } from "#foundation/options";

export const structureSchema = declareObject(
  {
    effects: effectsSchema,
    internals: internalsSchema,
  },
  {
    description: "Structure settings shared by every environment.",
    optional: true,
  },
);
