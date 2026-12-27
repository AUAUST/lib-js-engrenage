import { filter, includes, isNonEmptyArray, join } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";
import type { OptionSource } from "@auaust/nexus/options";

import { unpresettable } from "#project/config/constants";
import type { ConfigSlots } from "#project/config/types";

/**
 * Loads the values a preset supplies as the defaults of the config's inputs.
 *
 * @throws When it sets an input presets never set.
 */
export async function loadPresetLayers({
  name,
  load: loadValues,
}: ConfigSlots["presets"]): Promise<readonly OptionSource[]> {
  const loaded = (await loadValues?.()) ?? {};

  const reserved = filter(keys(loaded), (input) => {
    return includes(unpresettable, input);
  });

  if (isNonEmptyArray(reserved)) {
    throw new Error(
      `Preset "${name}" sets ${join(reserved, ", ")}, which presets never set`,
    );
  }

  return [
    {
      name: `preset "${name}"`,
      kind: "default",
      value: loaded,
    },
  ];
}
