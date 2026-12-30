import { getRunContext, type RunSlot } from "@auaust/extendo";
import { addIfAbsent } from "@auaust/toolkit/setlike";

import type { LoadedConfig } from "#project/config";

const printedFindings: RunSlot<Set<string>> = {
  create: () => {
    return new Set();
  },
};

function printFindings(config: LoadedConfig): void {
  const { reporter, run } = getRunContext();

  const printed = run.read(printedFindings);

  for (const { key, severity, message } of config.context.findings()) {
    if (!addIfAbsent(printed, key)) {
      continue;
    }

    if (severity === "notice") {
      reporter.log(message);
    } else {
      reporter.warn(message);
    }
  }
}

/**
 * Runs `work`, then prints through the run's reporter each finding on the
 * extensions and options of `config` the run has not printed yet, those `work`
 * adds included, even when it throws.
 *
 * @throws {unknown} What `work` throws.
 */
export async function withFindings<Result>(
  config: LoadedConfig,
  work: () => Promise<Result>,
): Promise<Result> {
  try {
    return await work();
  } finally {
    printFindings(config);
  }
}
