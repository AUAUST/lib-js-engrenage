import { isArray } from "@auaust/toolkit";
import { filter, map } from "@auaust/toolkit/array";
import { entries, record } from "@auaust/toolkit/object";

import type { Config } from "#tools/eslint/types";

function isWarning(entry: unknown): boolean {
  const severity: unknown = isArray(entry) ? entry[0] : entry;

  return severity === "warn" || severity === 1;
}

/**
 * Leaves out of `configs` each rule none of them sets to `warn`, keeping every
 * entry of the others and the place of each config object.
 */
export function keepReportableRules(configs: readonly Config[]): Config[] {
  const reportable = new Set<string>();

  for (const { rules = {} } of configs) {
    for (const [name, entry] of entries(rules)) {
      if (isWarning(entry)) {
        reportable.add(name);
      }
    }
  }

  return map(configs, (config) => {
    return config.rules === undefined
      ? config
      : {
          ...config,
          rules: record(
            filter(entries(config.rules), ([name]) => reportable.has(name)),
          ),
        };
  });
}
