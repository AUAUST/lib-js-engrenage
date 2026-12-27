import { join, map } from "@auaust/toolkit/array";
import type { Registry } from "@auaust/nexus/extensions";

import type { ConfigResolver, Extension } from "#project/config/types";

/**
 * Checks that each preset an extension of `registry` activates on is contributed
 * by one of them, whether or not the project takes it.
 */
export function checkPresetActivations(
  registry: Registry<Extension, ConfigResolver>,
): void {
  const presets = new Set(
    map(
      [...registry.registered("presets"), ...registry.leftOut("presets")],
      ({ entry }) => entry.name,
    ),
  );

  const findings: string[] = [];

  for (const { name, when } of registry.extensions) {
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
    throw new Error(`Invalid extensions:\n${join(findings, "\n")}`);
  }
}
