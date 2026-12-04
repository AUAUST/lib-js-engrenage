import { renderStructureDiagnostic } from "#batiment/structure/index.ts";
import { reportStructure } from "#project/structure/operations/reportStructure.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { GateResult } from "#project/gate/index.ts";

export async function runStructureCheck(
  config: LoadedConfig,
): Promise<GateResult> {
  const { diagnostics } = await reportStructure(config);

  const errors = diagnostics.filter(({ severity }) => severity === "error");

  const warnings = diagnostics.filter(({ severity }) => {
    return severity === "warning";
  });

  return {
    ok: errors.length === 0,
    output: errors.map(renderStructureDiagnostic).join("\n"),
    ...(warnings.length === 0
      ? {}
      : { warnings: warnings.map(renderStructureDiagnostic).join("\n") }),
  };
}
