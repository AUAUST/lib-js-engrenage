import { freeze } from "@auaust/toolkit/object";

import { declareSection, type OutputOf } from "#foundation/options";
import { referenceSchema } from "#project/environments/config/schemas/referenceSchema.ts";
import type { ConfigResolver } from "#project/config";

export const referenceOptionsSection = declareSection({
  declaration: referenceSchema,
  async resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<OutputOf<typeof referenceSchema>> {
    const option = reading.resolve({
      structureContract: await config.resolve("structure.contract"),
      reporter: config.context.reporter,
    });

    if (!option.enabled) {
      return option;
    }

    // @debt the root namespace's `children` default lives here, after the schema resolved, so the generated docs of `reference.structure` still state the shared default of an inferred tree
    return freeze({
      ...option,
      structure: freeze({ ...option.structure, children: "domains" }),
    });
  },
});
