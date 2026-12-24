import { getRunContext } from "@auaust/extendo";

import { backlog } from "#metalbrain/backlog/constants";
import { relocateRecordSites } from "#metalbrain/records";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  from: string,
  to: string,
): Promise<void> {
  const { reporter } = getRunContext();

  const project = await host.loadProject();

  const relocations = await relocateRecordSites(
    project.filesystem,
    backlog,
    { from, to },
    await project.loadRecordOptions(backlog),
  );

  await project.settle();

  for (const { id, site, relocated } of relocations) {
    reporter.log(`${id} ${site} → ${relocated}`);
  }
}
