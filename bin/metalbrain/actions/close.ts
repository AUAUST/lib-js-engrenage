import { createRecordKindResolver } from "#metalbrain/kinds";
import { closeRecords, formatRecordRename } from "#metalbrain/records";
import { getRunContext } from "#nexus/cli";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/nexus";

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
