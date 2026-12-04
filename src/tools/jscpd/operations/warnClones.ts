import { reportClones } from "#tools/jscpd/operations/reportClones.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { GateChanges, GateResult } from "#project/gate/index.ts";

export async function warnClones(
  config: LoadedConfig,
  { files }: GateChanges,
): Promise<GateResult> {
  const report = await reportClones(config, { files });

  return { ok: report === undefined, output: report ?? "" };
}
