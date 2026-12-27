import { declareSection } from "#foundation/options";
import { buildSchema } from "#project/build/config/schemas/buildSchema.ts";
import type { ConfigResolver } from "#project/config";
import type { Directory } from "#types";

export const buildOutDirSection = declareSection({
  declaration: buildSchema,
  resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<Directory | undefined> {
    return reading.entry("outDir").resolve({
      root: config.context.root,
      // @debt a workspace's fallback reads the inherited base tsconfig, the root's, whose `outDir` lies outside the workspace and is skipped only by the within-root check
      tsconfig() {
        return config.resolve("tsconfig");
      },
      tool() {
        return config.resolve("build.tool");
      },
    });
  },
});
