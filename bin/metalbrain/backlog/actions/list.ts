import { getRunContext } from "@auaust/extendo";

import { backlog } from "#metalbrain/backlog/constants";
import { formatRecordDetailTree, formatRecordTree } from "#metalbrain/kinds";
import { listRecords, type RecordPeriod } from "#metalbrain/records";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  category: string | undefined,
  full: boolean,
  period: RecordPeriod,
): Promise<void> {
  const { reporter } = getRunContext();

  const project = await host.loadProject();

  const entries = await listRecords(
    project.filesystem,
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
