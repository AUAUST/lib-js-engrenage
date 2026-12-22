import { getRunContext } from "@auaust/extendo";

import { backlog } from "#metalbrain/backlog/constants";
import { relocateRecordSites } from "#metalbrain/records";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/extendo";
import { resolveRecordWriteOptions } from "#tools/metalbrain";

export default async function (from: string, to: string): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const relocations = await relocateRecordSites(
    config.context.filesystem,
    backlog,
    { from, to },
    await resolveRecordWriteOptions(config, backlog),
  );

  await settleChanges(config, { check: false });

  for (const { id, site, relocated } of relocations) {
    reporter.log(`${id} ${site} → ${relocated}`);
  }
}
