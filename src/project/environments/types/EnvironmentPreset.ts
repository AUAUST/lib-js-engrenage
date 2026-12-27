import type { EnvironmentPreset as PlacedPreset } from "#batiment/environments";
import type { Execution } from "#project/environments/types/Execution.ts";

/**
 * Defaults a family of environments shares, each registration naming it and
 * overriding any field.
 */
export interface EnvironmentPreset extends PlacedPreset {
  /**
   * How the preset's environments execute, each field kept unless their
   * registration tunes it.
   */
  readonly execution?: Execution | undefined;
  /**
   * Whether the preset's environments run through a bundler pass; unset, the
   * build tool decides.
   */
  readonly bundled?: boolean | undefined;
}
