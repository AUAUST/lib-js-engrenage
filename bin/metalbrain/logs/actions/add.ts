import { listMergeHints } from "#metalbrain/kinds/index.ts";
import { findLogKind } from "#metalbrain/logs/lookup/index.ts";
import {
  addRecord,
  pickRecordValues,
  type RecordKind,
} from "#metalbrain/records/index.ts";
import { getRunContext } from "#nexus/cli/index.ts";
import { settleChanges } from "#project/sync/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (
  name: string,
  options: Readonly<Record<string, unknown>>,
  keywords: readonly string[],
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const { filesystem } = config.context;

  const agents = await config.resolve("agents");

  const logKind = findLogKind(name);

  const kind: RecordKind = logKind;

  const id = await addRecord(
    filesystem,
    kind,
    kind.name,
    pickRecordValues(kind, options),
    { wordCap: agents.wordCaps[logKind.wordCap] },
  );

  await settleChanges(config, { check: false });

  reporter.log(id);

  const hints = await listMergeHints(filesystem, kind, id, { keywords });

  for (const line of hints) {
    reporter.log(line);
  }
}
