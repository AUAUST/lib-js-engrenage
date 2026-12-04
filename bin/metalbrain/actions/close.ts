import { createRecordKindResolver } from "#metalbrain/kinds/index.ts";
import { closeRecords, formatRecordRename } from "#metalbrain/records/index.ts";
import { getRunContext } from "#nexus/cli/index.ts";
import { settleChanges } from "#project/sync/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (
  ids: readonly string[],
  kindName?: string,
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const { filesystem } = config.context;

  const closed = await closeRecords(
    filesystem,
    ids,
    createRecordKindResolver(filesystem, kindName),
  );

  for (const { given, found } of closed) {
    const rename = formatRecordRename(given, found.id);

    if (rename !== undefined) {
      reporter.warn(rename);
    }
  }

  await settleChanges(config, { check: false });
}
