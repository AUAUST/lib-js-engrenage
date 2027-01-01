import { loadHostedProject } from "#tools/metalbrain/adapters/loadHostedProject.ts";
import { formatCheckFailures } from "#tools/metalbrain/integration/utils/formatCheckFailures.ts";
import { loadProjectFunctions } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";
import type { GateResult } from "#project/gate";

// @debt a file a record cites that its own resource states as read by other steps alone skips this check when removed, until a record or any unstated file changes
/**
 * Runs metalbrain's check of the agent records alone, whatever changed:
 * what its config imports and the packages it reads decide its findings
 * as much as a record.
 *
 * @throws {Error} Metalbrain's package is not installed, or its config is missing.
 */
export async function runRecordsCheck(
  config: LoadedConfig,
): Promise<GateResult> {
  const { checkRecords } = await loadProjectFunctions(config, ["checkRecords"]);

  const failures = await checkRecords(await loadHostedProject(config));

  return { ok: failures.length === 0, output: formatCheckFailures(failures) };
}
