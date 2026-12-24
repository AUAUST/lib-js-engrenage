import { createRecordKindResolver } from "#metalbrain/kinds";
import { closeRecords } from "#metalbrain/records";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  ids: readonly string[],
  kindName?: string,
): Promise<void> {
  const project = await host.loadProject();

  const { filesystem } = project;

  await closeRecords(filesystem, ids, createRecordKindResolver(kindName));

  await project.settle();
}
