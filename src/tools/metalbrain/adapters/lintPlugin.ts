import { metalbrainPlugin } from "#metalbrain/lint";
import type { Plugin } from "#tools/eslint";

/**
 * Metalbrain's ESLint plugin as `eslint.packs` takes it.
 */
export const lintPlugin: Plugin = metalbrainPlugin;
