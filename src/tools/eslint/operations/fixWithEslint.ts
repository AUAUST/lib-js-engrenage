import { packages } from "#constants";
import {
  runGateBinary,
  type GateChanges,
  type GateResult,
} from "#project/gate/index.ts";
import { resolveEslintArguments } from "#tools/eslint/operations/resolveEslintArguments.ts";
import type { LoadedConfig } from "#project/config/index.ts";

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
