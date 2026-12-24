import { getRunContext } from "@auaust/extendo";

import { formatRecordDetailTree, formatRecordTree } from "#metalbrain/kinds";
import { findLogKind } from "#metalbrain/logs/lookup";
import {
  listRecords,
  pickRecordValues,
  type RecordPeriod,
} from "#metalbrain/records";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  name: string,
  options: Readonly<Record<string, unknown>>,
  full: boolean,
  period: RecordPeriod,
): Promise<void> {
  const { reporter } = getRunContext();

  const kind = findLogKind(name);

  const filters = Object.entries(pickRecordValues(kind, options));

  const project = await host.loadProject();

  const entries = await listRecords(
    project.filesystem,
    kind,
    undefined,
    period,
  );

  const records = entries
    .filter(({ entry }) => {
      return filters.every(([key, value]) => entry[key] === value);
    })
    .map((entry) => {
      return { ...entry, kind };
    });

  reporter.log(
    full ? formatRecordDetailTree(records) : formatRecordTree(records),
  );
}
