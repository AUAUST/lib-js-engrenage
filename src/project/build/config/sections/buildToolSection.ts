import { declareSection } from "#foundation/options";
import { buildSchema } from "#project/build/config/schemas/buildSchema.ts";
import { selectEntry, type ConfigResolver } from "#project/config";
import { readPreferredEntry } from "#project/presets";
import type { BuildTool } from "#project/build/ports";

export const buildToolSection = declareSection({
  declaration: buildSchema,
  async resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<BuildTool | false> {
    return selectEntry(config, "build.tools", {
      key: "build.tool",
      name: reading.entry("tool").resolve(undefined),
      preferred: readPreferredEntry(
        await config.resolve("preset"),
        "build.tools",
      ),
    });
  },
});
