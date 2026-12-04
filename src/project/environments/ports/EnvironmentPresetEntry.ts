import type { EnvironmentPreset } from "#batiment/environments/index.ts";
import type { EntryShape } from "#foundation/extensions/index.ts";
import type { Execution } from "#project/environments/types/Execution.ts";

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
