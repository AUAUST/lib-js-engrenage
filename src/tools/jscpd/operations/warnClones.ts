import { reportClones } from "#tools/jscpd/operations/reportClones";
import type { LoadedConfig } from "#project/config/index";
import type { GateChanges, GateResult } from "#project/gate/index";

export async function warnClones(
  config: LoadedConfig,
  { files }: GateChanges,
): Promise<GateResult> {
  const report = await reportClones(config, { files });

  return { ok: report === undefined, output: report ?? "" };
}
