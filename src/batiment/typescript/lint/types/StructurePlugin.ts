import type { ESLint } from "eslint";

import type { BatimentRules } from "#batiment/typescript/lint/types/BatimentRules.ts";

/**
 * The ESLint plugin of the structure rules, each pack holding rules alone.
 */
export interface StructurePlugin extends Omit<ESLint.Plugin, "configs"> {
  readonly configs: Readonly<
    Record<
      "recommended" | "recommended-type-checked" | "preferences",
      { readonly rules: BatimentRules }
    >
  >;
}
