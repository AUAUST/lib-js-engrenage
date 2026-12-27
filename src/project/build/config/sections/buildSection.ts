import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import { buildSchema } from "#project/build/config/schemas/buildSchema.ts";
import type { ResolvedBuild } from "#project/build/types";
import type { ConfigResolver } from "#project/config";

export const buildSection = declareSection({
  declaration: buildSchema,
  async resolve(
    input,
    config: ConfigResolver,
    reading,
  ): Promise<ResolvedBuild> {
    const context = {
      define: await config.resolve("define"),
      traits: await config.resolve("traits"),
    };

    return freeze({
      configuredOutDir: input?.outDir,
      clean: reading.entry("clean").resolve(context),
      sourcemap: reading.entry("sourcemap").resolve(context),
      minify: reading.entry("minify").resolve(context),
      typed: reading.entry("typed").resolve(context),
    });
  },
});
