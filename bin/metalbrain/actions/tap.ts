import { createRecordKindResolver } from "#metalbrain/kinds";
import { tapRecords } from "#metalbrain/records";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  ids: readonly string[],
  note: string | undefined,
  kindName: string,
): Promise<void> {
  const project = await host.loadProject();

  const { filesystem } = project;

  const wordCaps = await project.loadWordCaps();

  await tapRecords(filesystem, ids, createRecordKindResolver(kindName), {
    note,
    noteCap: wordCaps.logEntry,
    optionsOf: (kind) => project.loadRecordOptions(kind),
  });

  await project.settle();
}
