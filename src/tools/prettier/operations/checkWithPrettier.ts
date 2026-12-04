import { packages } from "#constants";
import { runGateBinary, type GateResult } from "#project/gate";
import { resolvePrettierAllArguments } from "#tools/prettier/operations/resolvePrettierAllArguments.ts";
import type { LoadedConfig } from "#project/config";

export async function checkWithPrettier(
  config: LoadedConfig,
): Promise<GateResult> {
  return runGateBinary(
    config.context.root,
    packages.prettier,
    await resolvePrettierAllArguments(config, ["--check"]),
  );
}
