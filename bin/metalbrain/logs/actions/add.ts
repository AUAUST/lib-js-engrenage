import { getRunContext } from "@auaust/extendo";

import { listMergeHints } from "#metalbrain/kinds";
import { findLogKind } from "#metalbrain/logs/lookup";
import {
  addRecord,
  pickRecordValues,
  type RecordKind,
} from "#metalbrain/records";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/extendo";
import { resolveRecordWriteOptions } from "#tools/metalbrain";

export default async function (
  name: string,
  options: Readonly<Record<string, unknown>>,
  keywords: readonly string[],
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const { filesystem } = config.context;

  const kind: RecordKind = findLogKind(name);

  const id = await addRecord(
    filesystem,
    kind,
    kind.name,
    pickRecordValues(kind, options),
    await resolveRecordWriteOptions(config, kind),
  );

  await settleChanges(config, { check: false });

  reporter.log(id);

  const hints = await listMergeHints(filesystem, kind, id, { keywords });

  for (const line of hints) {
    reporter.log(line);
  }
}
