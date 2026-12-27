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
  /**
   * The namespace kind of the top-level namespace each `environments` registration
   * of the preset places, named after it, on its directories, when no contributed
   * environment is named like it; unset, a registration places none.
   */
  readonly namespace?: string | undefined;
}

declare global {
  namespace Engrenage {
    interface Slots {
      environmentPresets: EnvironmentPresetEntry;
    }
  }
}
