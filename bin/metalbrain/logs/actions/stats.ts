import { findLogKind } from "#metalbrain/logs/lookup/index";
import { countRecords } from "#metalbrain/records/index";
import { getRunContext } from "#nexus/cli/index";
import { loadRunConfig } from "#tools/nexus/index";

export default async function (name: string): Promise<void> {
  const { reporter } = getRunContext();

  const kind = findLogKind(name);

  const config = await loadRunConfig();

  const counts = await countRecords(config.context.filesystem, kind);

  for (const { value, count, recurring } of counts) {
    reporter.log(`${count} ${value}${recurring ? " (recurring)" : ""}`);
  }
}
