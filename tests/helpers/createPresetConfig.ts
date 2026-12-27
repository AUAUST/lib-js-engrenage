import { toPromise } from "@auaust/toolkit/async";

import { createProjectConfig, type LoadedConfig } from "#project/config";
import type { Directory } from "#types";

/**
 * Loads the project at `root` from `input`, its defaults from a preset
 * returning `preset`.
 */
export function createPresetConfig({
  root,
  preset,
  input,
}: {
  root: Directory;
  preset: Readonly<Record<string, unknown>>;
  input: Readonly<Record<string, unknown>>;
}): LoadedConfig {
  const fixture = {
    name: "preset-fixture",
    contributes: {
      presets: [
        {
          name: "fixture",
          traits: [],
          load() {
            return toPromise(preset);
          },
        },
      ],
    },
  };

  return createProjectConfig({
    root,
    raw: {
      extensions: [fixture],
      preset: "fixture",
      ...input,
    },
    configFile: undefined,
  });
}
