import { backlog } from "#metalbrain/backlog/constants";
import { moveRecord } from "#metalbrain/records";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  id: string,
  category: string,
): Promise<void> {
  const project = await host.loadProject();

  await moveRecord(
    project.filesystem,
    backlog,
    id,
    category,
    await project.loadRecordOptions(backlog),
  );

  await project.settle();
}
