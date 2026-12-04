import { backlog } from "#metalbrain/backlog/constants.ts";
import { formatRecordRename, moveRecord } from "#metalbrain/records/index.ts";
import { getRunContext } from "#nexus/cli/index.ts";
import { settleChanges } from "#project/sync/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (given: string, category: string): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const agents = await config.resolve("agents");

  const { id } = await moveRecord(
    config.context.filesystem,
    backlog,
    given,
    category,
    { wordCap: agents.wordCaps[backlog.wordCap] },
  );

  const rename = formatRecordRename(given, id);

  if (rename !== undefined) {
    reporter.warn(rename);
  }

  await settleChanges(config, { check: false });
}
