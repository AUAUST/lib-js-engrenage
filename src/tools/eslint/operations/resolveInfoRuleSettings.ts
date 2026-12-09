import { map } from "@auaust/toolkit/array";

import { loadInfoRules } from "#tools/eslint/operations/loadInfoRules.ts";
import type { LoadedConfig } from "#project/config";
import type { Settings } from "#tools/vscode";

/**
 * The VS Code setting showing at `info` severity the rules the project's ESLint
 * config sets to `info`.
 */
export async function resolveInfoRuleSettings(
  config: LoadedConfig,
): Promise<Settings> {
  const rules = await loadInfoRules(config.context.root);

  return {
    "eslint.rules.customizations": map(rules, (rule) => {
      return {
        rule,
        severity: "info",
      };
    }),
  };
}
