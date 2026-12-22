import { createRecordKindResolver } from "#metalbrain/kinds";
import { closeRecords } from "#metalbrain/records";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/extendo";

export default async function (
  ids: readonly string[],
  kindName?: string,
): Promise<void> {
  const config = await loadRunConfig();

  const { filesystem } = config.context;

  await closeRecords(filesystem, ids, createRecordKindResolver(kindName));

  await settleChanges(config, { check: false });
}
