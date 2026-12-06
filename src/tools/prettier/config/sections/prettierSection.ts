import { composer } from "@auaust/toolkit";
import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import { locateFile, type ConfigResolver } from "#project/config";
import { prettierSchema } from "#tools/prettier/config/schemas/prettierSchema.ts";
import type { ResolvedPrettier } from "#tools/prettier/types";

export const prettierSection = declareSection({
  declaration: prettierSchema,
  resolve(input, config: ConfigResolver): ResolvedPrettier {
    const { root, filesystem } = config.context;

    const {
      prettierignore,
    } = prettierSchema.resolve(input, config, "prettier");

    return freeze(
      composer.compose(
        {},
        composer.getters({
          prettierignore: () => {
            return locateFile(
              { root, filesystem },
              prettierignore.file,
              prettierignore.configured,
            );
          },
        }),
      ),
    );
  },
});
