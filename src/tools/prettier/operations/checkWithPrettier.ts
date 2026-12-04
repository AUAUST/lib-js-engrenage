import { packages } from "#constants";
import { runGateBinary, type GateResult } from "#project/gate/index.ts";
import { resolvePrettierAllArguments } from "#tools/prettier/operations/resolvePrettierAllArguments.ts";
import type { LoadedConfig } from "#project/config/index.ts";

export async function checkWithPrettier(
  config: LoadedConfig,
): Promise<GateResult> {
  return runGateBinary(
    config.context.root,
    packages.prettier,
    await resolvePrettierAllArguments(config, ["--check"]),
  );
}
