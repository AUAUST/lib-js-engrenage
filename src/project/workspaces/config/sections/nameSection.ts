import { basename } from "node:path";

import { join } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import { declareSection } from "#foundation/options";
import { nameSchema } from "#project/workspaces/config/schemas/nameSchema.ts";
import { directoryPlaceholder } from "#project/workspaces/constants";
import type { ConfigResolver } from "#project/config";
import type { PackageName } from "#types";

export const nameSection = declareSection({
  declaration: nameSchema,
  async resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<PackageName | undefined> {
    const name = reading.resolve(undefined);

    if (name === undefined) {
      const { optional } = await config.resolve("packageJson");

      return optional.name;
    }

    return join(
      split(name, directoryPlaceholder),
      basename(config.context.root),
    );
  },
});
