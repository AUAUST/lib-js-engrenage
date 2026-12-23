import type { InfoRules } from "#tools/eslint/types/InfoRules.ts";

/**
 * Entries of the rules listed packages ship, which also accept `info`.
 */
export type LibraryRules = InfoRules<Engrenage.PackRules>;
