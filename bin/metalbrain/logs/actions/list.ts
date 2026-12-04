import {
  formatRecordDetailTree,
  formatRecordTree,
} from "#metalbrain/kinds/index.ts";
import { findLogKind } from "#metalbrain/logs/lookup/index.ts";
import { listRecords, pickRecordValues } from "#metalbrain/records/index.ts";
import { getRunContext } from "#nexus/cli/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (
  name: string,
  options: Readonly<Record<string, unknown>>,
  full: boolean,
): Promise<void> {
  const { reporter } = getRunContext();

  const kind = findLogKind(name);

  const filters = Object.entries(pickRecordValues(kind, options));

  const config = await loadRunConfig();

  const entries = await listRecords(config.context.filesystem, kind);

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
