import { freeze } from "@auaust/toolkit/object";

import { declareSection, type OutputOf } from "#foundation/options";
import { referenceSchema } from "#project/environments/config/schemas/referenceSchema.ts";
import type { ConfigResolver } from "#project/config";

export const referenceOptionsSection = declareSection({
  declaration: referenceSchema,
  async resolve(
    input,
    config: ConfigResolver,
  ): Promise<OutputOf<typeof referenceSchema>> {
    const option = referenceSchema.resolve(
      input,
      {
        domainContract: await config.resolve("structure.domainContract"),
        reporter: config.context.reporter,
      },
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
