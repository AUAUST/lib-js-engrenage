import type { LanguageSelection } from "#batiment/environments/types/LanguageSelection.ts";

/**
 * A language an environment selects: its name, taking its defaults, or a
 * selection with options.
 */
export type LanguageChoice = string | LanguageSelection;
