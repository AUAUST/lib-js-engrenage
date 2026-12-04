import { packages } from "#constants";
import { runGateBinary, type GateResult } from "#project/gate";
import { resolveEslintArguments } from "#tools/eslint/operations/resolveEslintArguments.ts";
import type { LoadedConfig } from "#project/config";

export function checkWithEslint(config: LoadedConfig): Promise<GateResult> {
  return runGateBinary(
    config.context.root,
    packages.eslint,
    resolveEslintArguments([]),
  );
}
