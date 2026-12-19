import { recordKinds } from "#metalbrain/kinds/constants";
import {
  findNamespaceViolations,
  findRecordViolations,
  throwViolations,
} from "#metalbrain/records";
import { hasPreferredAgents } from "#metalbrain/runtimes";
import { resolveRecordWriteOptions } from "#tools/metalbrain/operations/resolveRecordWriteOptions.ts";
import type { LoadedConfig } from "#project/config";

export async function checkRecords(config: LoadedConfig): Promise<void> {
  const agents = await config.resolve("agents");

  if (!hasPreferredAgents(agents)) {
    return;
  }

  const violations = findNamespaceViolations(recordKinds);

  for (const kind of recordKinds) {
    violations.push(
      ...(await findRecordViolations(
        config.context.filesystem,
        kind,
        await resolveRecordWriteOptions(config, kind),
      )),
    );
  }

  throwViolations("Agent records depart from their file schemas:", violations);
}
