import type { EnvironmentPreset } from "#batiment/environments";
import type { EntryShape } from "#nexus/extensions";
import type { Execution } from "#project/environments/types";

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
  readonly tsconfig?: boolean;
  /**
   * The namespace kind of the top-level namespace each `environments` registration
   * of the preset places, named after it, on its directories, when no contributed
   * environment is named like it; unset, a registration places none.
   */
  readonly namespace?: string;
  /**
   * How the preset's environments execute, each field kept unless their
   * registration tunes it.
   */
  readonly execution?: Execution;
}

declare global {
  namespace Engrenage {
    interface Slots {
      environmentPresets: EnvironmentPresetEntry;
    }
  }
}
