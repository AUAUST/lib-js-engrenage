import type { InferInput } from "valibot";

import type { optionsSchema } from "#tools/eslint/config/schemas/optionsSchema.ts";

/**
 * Options of `defineEslintConfig`; the packs it runs are chosen in the project's
 * `extensions`, single rules in ESLint's `rules`.
 */
export type Options = InferInput<typeof optionsSchema>;
