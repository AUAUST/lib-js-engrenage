import { backlog } from "#metalbrain/backlog/constants";
import { formatRecordDetailTree, formatRecordTree } from "#metalbrain/kinds";
import { listRecords, type RecordPeriod } from "#metalbrain/records";
import { getRunContext } from "#nexus/cli";
import { loadRunConfig } from "#tools/nexus";

export default async function (
  category: string | undefined,
  full: boolean,
  period: RecordPeriod,
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const entries = await listRecords(
    config.context.filesystem,
    backlog,
    category,
    period,
  );

  const records = entries.map((entry) => {
    return { ...entry, kind: backlog };
  });

  reporter.log(
    full ? formatRecordDetailTree(records) : formatRecordTree(records),
  );
}
