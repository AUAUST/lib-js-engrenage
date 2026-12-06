import { backlog } from "#metalbrain/backlog/constants";
import { moveRecord } from "#metalbrain/records";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/nexus";

export default async function (id: string, category: string): Promise<void> {
  const config = await loadRunConfig();

  const agents = await config.resolve("agents");

  await moveRecord(config.context.filesystem, backlog, id, category, {
    wordCap: agents.wordCaps[backlog.wordCap],
  });

  await settleChanges(config, { check: false });
}
