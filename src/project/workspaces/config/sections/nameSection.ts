import { basename } from "node:path";

import { declareSection } from "#foundation/options/index.ts";
import { nameSchema } from "#project/workspaces/config/schemas/nameSchema.ts";
import { directoryPlaceholder } from "#project/workspaces/constants.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { PackageName } from "#types/PackageName.ts";

export const nameSection = declareSection({
  declaration: nameSchema,
  async resolve(
    input,
    config: ConfigResolver,
  ): Promise<PackageName | undefined> {
    const name = nameSchema.resolve(input, undefined, "name");

    if (name === undefined) {
      const { optional } = await config.resolve("packageJson");

      return optional.name;
    }

    return name.split(directoryPlaceholder).join(basename(config.context.root));
  },
});
