import type { EntryShape } from "@auaust/nexus/extensions";

import type { Trait } from "#project/presets/types";

/**
 * A project preset, contributed to the `presets` slot: the traits and defaults
 * a project's `preset` selects.
 */
export interface PresetEntry extends EntryShape {
  /**
   * The `preset` value selecting this preset.
   */
  readonly name: string;
  /**
   * The traits the preset turns on, before the `traits` adjustments.
   */
  readonly traits: readonly Trait[];
  // @debt keyed by any slot, but only `build.tools` reads it while `format.formatters` ignores it; slot and entry names are plain strings, so a typo is silently ignored
  /**
   * Entry names by slot: the entry picked when its slot's key is unset and
   * the entry is active.
   */
  readonly prefers?: Readonly<Record<string, string>> | undefined;
  /**
   * Loads config defaults, a partial config in its own shape, merged under
   * the project's values as each option declares; called once per preset.
   * Setting `preset` or `extensions` fails the config. Without it, the preset
   * sets no defaults.
   */
  readonly load?:
    (() => Promise<Readonly<Record<string, unknown>>>) | undefined;
}

declare global {
  namespace Engrenage {
    interface Slots {
      presets: PresetEntry;
    }

    interface Presets {}
  }
}
