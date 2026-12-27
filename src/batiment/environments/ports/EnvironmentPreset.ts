import type { LanguageChoice } from "#batiment/environments/types";

/**
 * Defaults a family of environments shares, each registration naming it and
 * overriding any field.
 */
export interface EnvironmentPreset {
  /**
   * Names the preset, which each registered environment tuning it names
   * as its `preset`.
   */
  readonly name: string;
  /**
   * The languages the preset's environments select unless their registration
   * names others.
   */
  readonly languages?: readonly LanguageChoice[] | undefined;
}
