import { findNamedRecordKind } from "#metalbrain/kinds";
import { mergeRecord } from "#metalbrain/records";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  removed: string,
  kept: string,
  note: string | undefined,
  kindName: string,
): Promise<void> {
  const project = await host.loadProject();

  const wordCaps = await project.loadWordCaps();

  const kind = findNamedRecordKind(kindName);

  await mergeRecord(
    project.filesystem,
    kind,
    {
      removed,
      kept,
    },
    {
      note,
      noteCap: wordCaps.logEntry,
      ...(await project.loadRecordOptions(kind)),
    },
  );

  await project.settle();
}
