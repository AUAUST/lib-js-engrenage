import { declareSection } from "#foundation/options/index.ts";
import { buildSchema } from "#project/build/config/schemas/buildSchema.ts";
import { selectEntry, type ConfigResolver } from "#project/config/index.ts";
import { readPreferredEntry } from "#project/presets/index.ts";
import type { BuildTool } from "#project/build/ports/BuildTool.ts";

export const buildToolSection = declareSection({
  declaration: buildSchema,
  async resolve(input, config: ConfigResolver): Promise<BuildTool | false> {
    return selectEntry(config, "build.tools", {
      key: "build.tool",
      name: buildSchema.entries.tool.resolve(
        input?.tool,
        undefined,
        "build.tool",
      ),
      preferred: readPreferredEntry(
        await config.resolve("preset"),
        "build.tools",
      ),
    });
  },
});
