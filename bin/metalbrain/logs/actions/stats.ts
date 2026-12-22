import { getRunContext } from "@auaust/extendo";

import { findLogKind } from "#metalbrain/logs/lookup";
import { countRecords } from "#metalbrain/records";
import { loadRunConfig } from "#tools/extendo";

export default async function (name: string): Promise<void> {
  const { reporter } = getRunContext();

  const kind = findLogKind(name);

  const config = await loadRunConfig();

  const counts = await countRecords(config.context.filesystem, kind);

  for (const { value, count, recurring } of counts) {
    reporter.log(`${count} ${value}${recurring ? " (recurring)" : ""}`);
  }
}
