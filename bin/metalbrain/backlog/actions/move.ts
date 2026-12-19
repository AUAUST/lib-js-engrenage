import { backlog } from "#metalbrain/backlog/constants";
import { moveRecord } from "#metalbrain/records";
import { settleChanges } from "#project/sync";
import { resolveRecordWriteOptions } from "#tools/metalbrain";
import { loadRunConfig } from "#tools/nexus";

export default async function (id: string, category: string): Promise<void> {
  const config = await loadRunConfig();

  await moveRecord(
    config.context.filesystem,
    backlog,
    id,
    category,
    await resolveRecordWriteOptions(config, backlog),
  );

  await settleChanges(config, { check: false });
}
