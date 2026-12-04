import { backlog } from "#metalbrain/backlog/constants.ts";
import { formatRecordDetailTree, formatRecordTree } from "#metalbrain/kinds";
import { listRecords } from "#metalbrain/records";
import { getRunContext } from "#nexus/cli";
import { loadRunConfig } from "#tools/nexus";

export default async function (
  category: string | undefined,
  full: boolean,
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const entries = await listRecords(
    config.context.filesystem,
    backlog,
    category,
  );

  const records = entries.map((entry) => {
    return { ...entry, kind: backlog };
  });

  reporter.log(
    full ? formatRecordDetailTree(records) : formatRecordTree(records),
  );
}
