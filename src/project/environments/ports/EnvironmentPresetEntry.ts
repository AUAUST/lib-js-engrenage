import type { EntryShape } from "@auaust/nexus/extensions";

import type { EnvironmentPreset } from "#project/environments/types";

/**
 * An environment preset, contributed to the `environmentPresets` slot: the
 * defaults the environments naming it start from.
 */
export interface EnvironmentPresetEntry extends EntryShape, EnvironmentPreset {
  /**
   * Names the preset, which each registered environment tuning it names
   * as its `preset`.
   */
  readonly name: string;
  /**
   * Whether the preset's environments have a TypeScript project configuration,
   * configured by `environments.<name>.tsconfig`.
   */
  readonly tsconfig?: boolean | undefined;
}

declare global {
  namespace Engrenage {
    interface Slots {
      environmentPresets: EnvironmentPresetEntry;
    }
  }
}
