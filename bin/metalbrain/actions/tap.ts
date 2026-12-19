import { createRecordKindResolver } from "#metalbrain/kinds";
import { tapRecords } from "#metalbrain/records";
import { settleChanges } from "#project/sync";
import { resolveRecordWriteOptions } from "#tools/metalbrain";
import { loadRunConfig } from "#tools/nexus";

export default async function (
  ids: readonly string[],
  note: string | undefined,
  kindName: string,
): Promise<void> {
  const config = await loadRunConfig();

  const { filesystem } = config.context;

  const agents = await config.resolve("agents");

  await tapRecords(filesystem, ids, createRecordKindResolver(kindName), {
    note,
    noteCap: agents.wordCaps.logEntry,
    optionsOf: (kind) => resolveRecordWriteOptions(config, kind),
  });

  await settleChanges(config, { check: false });
}
