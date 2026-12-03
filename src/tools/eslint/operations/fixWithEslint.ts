import { packages } from "#constants";
import {
  runGateBinary,
  type GateChanges,
  type GateResult,
} from "#project/gate/index";
import { resolveEslintArguments } from "#tools/eslint/operations/resolveEslintArguments";
import type { LoadedConfig } from "#project/config/index";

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
