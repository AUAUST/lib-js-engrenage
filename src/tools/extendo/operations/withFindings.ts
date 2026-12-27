import { getRunContext, type RunSlot } from "@auaust/extendo";

import { engrenage } from "#constants";
import type { ConfigFinding, LoadedConfig } from "#project/config";

const printedFindings: RunSlot<Set<string>> = {
  create: () => {
    return new Set();
  },
};

// @debt engrenage's own instructions, stated in the slot's former form, are read through upgrades, and only engrenage's authors can act on that notice; stating them as definitions removes the need to hide it
function isOwnUpgrade(finding: ConfigFinding): boolean {
  return (
    finding.kind === "upgraded" &&
    "contributor" in finding &&
    finding.contributor.name === engrenage
  );
}

function printFindings(config: LoadedConfig): void {
  const { reporter, run } = getRunContext();

  const printed = run.read(printedFindings);

  for (const finding of config.context.findings()) {
    const { key, severity, message } = finding;

    if (printed.has(key) || isOwnUpgrade(finding)) {
      continue;
    }

    printed.add(key);

    if (severity === "notice") {
      reporter.log(message);
    } else {
      reporter.warn(message);
    }
  }
}

/**
 * Runs `work`, then prints through the run's reporter each finding on the
 * extensions and options of `config` the run has not printed yet, those
 * `work` adds included, even when it throws, but no notice of engrenage's own
 * contributions being read through upgrades.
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
