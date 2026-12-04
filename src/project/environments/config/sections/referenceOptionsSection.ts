import { freeze } from "@auaust/toolkit/object";

import { declareSection, type OutputOf } from "#foundation/options/index.ts";
import { referenceSchema } from "#project/environments/config/schemas/referenceSchema.ts";
import type { ConfigResolver } from "#project/config/index.ts";

export const referenceOptionsSection = declareSection({
  declaration: referenceSchema,
  resolve(input, config: ConfigResolver): OutputOf<typeof referenceSchema> {
    const option = referenceSchema.resolve(
      input,
      { reporter: config.context.reporter },
      "reference",
    );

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
