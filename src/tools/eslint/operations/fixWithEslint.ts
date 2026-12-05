import { resolveEslintArguments } from "#tools/eslint/operations/resolveEslintArguments.ts";
import { runEslintInParts } from "#tools/eslint/operations/runEslintInParts.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges, GateResult } from "#project/gate";

export function fixWithEslint(
  config: LoadedConfig,
  { files }: GateChanges,
): Promise<GateResult> {
  return runEslintInParts(
    config,
    resolveEslintArguments(["--fix", "--no-warn-ignored", "--", ...files]),
  );
}
