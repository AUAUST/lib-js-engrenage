import { declareSection } from "#foundation/options/index.ts";
import { buildSchema } from "#project/build/config/schemas/buildSchema.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { Directory } from "#types/Directory.ts";

export const buildOutDirSection = declareSection({
  declaration: buildSchema,
  resolve(input, config: ConfigResolver): Promise<Directory | undefined> {
    return buildSchema.entries.outDir.resolve(
      input?.outDir,
      {
        root: config.context.root,
        // @debt a workspace's fallback reads the inherited base tsconfig, the root's, whose `outDir` lies outside the workspace and is skipped only by the within-root check
        tsconfig() {
          return config.resolve("tsconfig");
        },
        tool() {
          return config.resolve("build.tool");
        },
      },
      "build.outDir",
    );
  },
});
