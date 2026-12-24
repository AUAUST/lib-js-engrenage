import { getRunContext } from "@auaust/extendo";

import { findLogKind } from "#metalbrain/logs/lookup";
import { countRecords } from "#metalbrain/records";
import type { CommandHost } from "#metalbrain/commands";

export default async function (host: CommandHost, name: string): Promise<void> {
  const { reporter } = getRunContext();

  const kind = findLogKind(name);

  const project = await host.loadProject();

  const counts = await countRecords(project.filesystem, kind);

  for (const { value, count, recurring } of counts) {
    reporter.log(`${count} ${value}${recurring ? " (recurring)" : ""}`);
  }
}
