import type { ESLint } from "eslint";

import { debtMarkers } from "#metalbrain/lint/rules/debtMarkers.ts";
import type { MetalbrainRules } from "#metalbrain/lint/types";

/**
 * The ESLint plugin of metalbrain's formats: its `recommended` pack reports
 * what breaks them.
 */
export const metalbrainPlugin = {
  meta: {
    name: "metalbrain",
    namespace: "metalbrain",
  },
  rules: {
    "debt-markers": debtMarkers,
  },
  configs: {
    recommended: {
      rules: {
        "metalbrain/debt-markers": "error",
      } satisfies MetalbrainRules,
    },
  },
} satisfies ESLint.Plugin;
