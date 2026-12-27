import { declareSection } from "#foundation/options";
import { selectEntry, type ConfigResolver } from "#project/config";
import { presetSchema } from "#project/presets/config/schemas/presetSchema.ts";
import type { PresetEntry } from "#project/presets/ports";

export const presetSection = declareSection({
  declaration: presetSchema,
  async resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<PresetEntry | false> {
    const name = reading.resolve(undefined);

    if (name === undefined) {
      return false;
    }

    return selectEntry(config, "presets", { key: "preset", name });
  },
});
