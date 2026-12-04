import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options/index.ts";
import { buildSchema } from "#project/build/config/schemas/buildSchema.ts";
import type { ResolvedBuild } from "#project/build/types/ResolvedBuild.ts";
import type { ConfigResolver } from "#project/config/index.ts";

export const buildSection = declareSection({
  declaration: buildSchema,
  async resolve(input, config: ConfigResolver): Promise<ResolvedBuild> {
    const { entries } = buildSchema;

    const context = {
      define: await config.resolve("define"),
      traits: await config.resolve("traits"),
    };

    return freeze({
      configuredOutDir: input?.outDir,
      clean: entries.clean.resolve(input?.clean, context, "build.clean"),
      sourcemap: entries.sourcemap.resolve(
        input?.sourcemap,
        context,
        "build.sourcemap",
      ),
      minify: entries.minify.resolve(input?.minify, context, "build.minify"),
      typed: entries.typed.resolve(input?.typed, context, "build.typed"),
      sourceExports: entries.sourceExports.resolve(
        input?.sourceExports,
        context,
        "build.sourceExports",
      ),
    });
  },
});
