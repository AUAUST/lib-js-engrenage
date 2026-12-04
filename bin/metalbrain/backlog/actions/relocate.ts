import { backlog } from "#metalbrain/backlog/constants.ts";
import { relocateRecordSites } from "#metalbrain/records";
import { getRunContext } from "#nexus/cli";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/nexus";

export default async function (from: string, to: string): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const agents = await config.resolve("agents");

  const relocations = await relocateRecordSites(
    config.context.filesystem,
    backlog,
    { from, to },
    { wordCap: agents.wordCaps[backlog.wordCap] },
  );

  await settleChanges(config, { check: false });

  for (const { id, site, relocated } of relocations) {
    reporter.log(`${id} ${site} → ${relocated}`);
  }
}
