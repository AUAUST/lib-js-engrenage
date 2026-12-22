import { findNamedRecordKind } from "#metalbrain/kinds";
import { mergeRecord } from "#metalbrain/records";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/extendo";
import { resolveRecordWriteOptions } from "#tools/metalbrain";

export default async function (
  removed: string,
  kept: string,
  note: string | undefined,
  kindName: string,
): Promise<void> {
  const config = await loadRunConfig();

  const { wordCaps } = await config.resolve("agents");

  const kind = findNamedRecordKind(kindName);

  await mergeRecord(
    config.context.filesystem,
    kind,
    {
      removed,
      kept,
    },
    {
      note,
      noteCap: wordCaps.logEntry,
      ...(await resolveRecordWriteOptions(config, kind)),
    },
  );

  await settleChanges(config, { check: false });
}
