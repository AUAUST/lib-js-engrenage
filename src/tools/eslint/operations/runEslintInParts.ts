import { filter, join, map, toSorted } from "@auaust/toolkit/array";

import { packages } from "#constants";
import {
  countProcessSlots,
  hasOption,
  runInSlots,
} from "#foundation/processes";
import { runGateBinary, type GateResult } from "#project/gate";
import {
  eslintPartMemory,
  eslintWritingOptions,
} from "#tools/eslint/constants";
import { adviseOnStaleSuppressions } from "#tools/eslint/operations/adviseOnStaleSuppressions.ts";
import { planEslintRuns } from "#tools/eslint/operations/planEslintRuns.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Runs ESLint on what `args` name in the runs `planEslintRuns` plans, passing
 * when all pass and reporting each failing one's output in planned order. They
 * run side by side, largest first, or one after another when `args` make ESLint
 * write files other runs may read.
 */
export async function runEslintInParts(
  config: LoadedConfig,
  args: readonly string[],
): Promise<GateResult> {
  const runs = await planEslintRuns(config, args);

  const isWriting = hasOption(args, eslintWritingOptions);

  const outputs = new Map<readonly string[], string>();

  await runInSlots(
    isWriting ? runs : toSorted(runs, (a, b) => b.length - a.length),
    isWriting ? 1 : countProcessSlots(eslintPartMemory),
    async (run) => {
      const {
        ok,
        output,
      } = await runGateBinary(config.context.root, packages.eslint, run);

      if (!ok) {
        outputs.set(run, await adviseOnStaleSuppressions(config, run, output));
      }
    },
  );

  const failures = filter(
    map(runs, (run) => outputs.get(run)),
    (output) => output !== undefined,
  );

  return { ok: failures.length === 0, output: join(failures, "\n") };
}
