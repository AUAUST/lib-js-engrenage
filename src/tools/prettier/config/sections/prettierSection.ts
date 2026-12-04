import { compose } from "@auaust/toolkit/composer";
import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options/index.ts";
import { locateFile, type ConfigResolver } from "#project/config/index.ts";
import { prettierSchema } from "#tools/prettier/config/schemas/prettierSchema.ts";
import type { ResolvedPrettier } from "#tools/prettier/types/ResolvedPrettier.ts";

export const prettierSection = declareSection({
  declaration: prettierSchema,
  resolve(input, config: ConfigResolver): ResolvedPrettier {
    const { root, filesystem } = config.context;

    const {
      prettierignore,
    } = prettierSchema.resolve(input, config, "prettier");

    return freeze(
      compose(
        {},
        compose.getters({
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
