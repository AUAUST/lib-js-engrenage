import { filter, join, map } from "@auaust/toolkit/array";

import { renderStructureDiagnostic } from "#batiment/structure";
import { reportStructure } from "#project/structure/operations/reportStructure.ts";
import type { LoadedConfig } from "#project/config";
import type { GateResult } from "#project/gate";

export async function runStructureCheck(
  config: LoadedConfig,
): Promise<GateResult> {
  const { diagnostics } = await reportStructure(config);

  const errors = filter(diagnostics, ({ severity }) => severity === "error");

  const warnings = filter(diagnostics, ({ severity }) => {
    return severity === "warning";
  });

  return {
    ok: errors.length === 0,
    output: join(map(errors, renderStructureDiagnostic), "\n"),
    ...(warnings.length === 0
      ? {}
      : { warnings: join(map(warnings, renderStructureDiagnostic), "\n") }),
  };
}
