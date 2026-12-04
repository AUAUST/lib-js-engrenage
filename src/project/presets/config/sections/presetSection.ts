import { declareSection } from "#foundation/options/index.ts";
import { selectEntry, type ConfigResolver } from "#project/config/index.ts";
import { presetSchema } from "#project/presets/config/schemas/presetSchema.ts";
import type { PresetEntry } from "#project/presets/ports/PresetEntry.ts";

export const presetSection = declareSection({
  declaration: presetSchema,
  async resolve(input, config: ConfigResolver): Promise<PresetEntry | false> {
    const name = presetSchema.resolve(input, undefined, "preset");

    if (name === undefined) {
      return false;
    }

    return selectEntry(config, "presets", { key: "preset", name });
  },
});
