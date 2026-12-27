import { join } from "@auaust/toolkit/array";

import { packages } from "#constants";
import { runGateBinary, type GateResult } from "#project/gate";
import { adviseOnStaleSuppressions } from "#tools/eslint/operations/adviseOnStaleSuppressions.ts";
import { planEslintRuns } from "#tools/eslint/operations/planEslintRuns.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Runs ESLint on what `args` name in the runs `planEslintRuns` plans, one
 * after another, passing when every run passes and reporting the output of
 * each one that fails.
 */
export async function runEslintInParts(
  config: LoadedConfig,
  args: readonly string[],
): Promise<GateResult> {
  const failures: string[] = [];

  for (const run of await planEslintRuns(config, args)) {
    const {
      ok,
      output,
    } = await runGateBinary(config.context.root, packages.eslint, run);

    if (!ok) {
      failures.push(await adviseOnStaleSuppressions(config, run, output));
    }
  }

  return { ok: failures.length === 0, output: join(failures, "\n") };
}
