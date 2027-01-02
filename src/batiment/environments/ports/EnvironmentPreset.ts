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
  /**
   * The namespace kind of the top-level namespace each `environments` registration
   * of the preset places, named after it, on its directories, when no contributed
   * environment is named like it; unset, a registration places none.
   */
  readonly namespace?: string | undefined;
}
