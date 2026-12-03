import { packages } from "#constants";
import { runGateBinary, type GateResult } from "#project/gate/index";
import { resolveVitestArguments } from "#tools/vitest/operations/resolveVitestArguments";
import type { LoadedConfig } from "#project/config/index";

export function checkWithVitest(config: LoadedConfig): Promise<GateResult> {
  return runGateBinary(
    config.context.root,
    packages.vitest,
    resolveVitestArguments(["--passWithNoTests", "--silent=passed-only"]),
  );
}
