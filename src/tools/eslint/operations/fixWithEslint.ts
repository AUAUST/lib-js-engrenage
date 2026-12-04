import { packages } from "#constants";
import {
  runGateBinary,
  type GateChanges,
  type GateResult,
} from "#project/gate";
import { resolveEslintArguments } from "#tools/eslint/operations/resolveEslintArguments.ts";
import type { LoadedConfig } from "#project/config";

export function fixWithEslint(
  config: LoadedConfig,
  { files }: GateChanges,
): Promise<GateResult> {
  return runGateBinary(
    config.context.root,
    packages.eslint,
    resolveEslintArguments(["--fix", "--no-warn-ignored", "--", ...files]),
  );
}
