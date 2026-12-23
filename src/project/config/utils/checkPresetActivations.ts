import { flatMap } from "@auaust/toolkit/array";

import type { Extension } from "#project/config/types";

/**
 * Checks that each preset one of `extensions` activates on is contributed by one
 * of them, whether or not the project takes it.
 */
export function checkPresetActivations(extensions: readonly Extension[]): void {
  const presets = new Set(
    flatMap(extensions, ({ contributes }) => {
      return (contributes?.presets ?? []).map(({ name }) => name);
    }),
  );

  const findings: string[] = [];

  for (const { name, when } of extensions) {
    if (when === undefined || !("preset" in when)) {
      continue;
    }

    const { preset } = when;

    if (preset !== undefined && !presets.has(preset)) {
      findings.push(
        `${name} activates on preset "${preset}", which no registered extension contributes`,
      );
    }
  }

  if (findings.length > 0) {
    throw new Error(`Invalid extensions:\n${findings.join("\n")}`);
  }
}
