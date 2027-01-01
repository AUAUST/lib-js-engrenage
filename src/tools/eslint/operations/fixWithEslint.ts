import { resolveEslintArguments } from "#tools/eslint/operations/resolveEslintArguments.ts";
import { runEslintInParts } from "#tools/eslint/operations/runEslintInParts.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges, GateResult } from "#project/gate";

export async function fixWithEslint(
  config: LoadedConfig,
  { files }: GateChanges,
): Promise<GateResult> {
  if (files.length === 0) {
    return { ok: true, output: "" };
  }

  return runEslintInParts(
    config,
    resolveEslintArguments(["--fix", "--no-warn-ignored", "--", ...files]),
  );
}
