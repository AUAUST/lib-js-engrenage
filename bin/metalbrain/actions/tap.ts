import { createRecordKindResolver } from "#metalbrain/kinds/index.ts";
import { formatRecordRename, tapRecords } from "#metalbrain/records/index.ts";
import { getRunContext } from "#nexus/cli/index.ts";
import { settleChanges } from "#project/sync/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (
  ids: readonly string[],
  note: string | undefined,
  kindName: string,
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const { filesystem } = config.context;

  const agents = await config.resolve("agents");

  const tapped = await tapRecords(
    filesystem,
    ids,
    createRecordKindResolver(filesystem, kindName),
    {
      note,
      noteCap: agents.wordCaps.logEntry,
      wordCaps: { ...agents.wordCaps },
    },
  );

  for (const { given, found } of tapped) {
    const rename = formatRecordRename(given, found.id);

    if (rename !== undefined) {
      reporter.warn(rename);
    }
  }

  await settleChanges(config, { check: false });
}
