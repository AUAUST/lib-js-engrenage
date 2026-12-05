import { resolveEslintArguments } from "#tools/eslint/operations/resolveEslintArguments.ts";
import { runEslintInParts } from "#tools/eslint/operations/runEslintInParts.ts";
import type { LoadedConfig } from "#project/config";
import type { GateResult } from "#project/gate";

export function checkWithEslint(config: LoadedConfig): Promise<GateResult> {
  return runEslintInParts(config, resolveEslintArguments([]));
}
