import { createBacklogCategory } from "#metalbrain/backlog";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  category: string,
  purpose: string,
): Promise<void> {
  const project = await host.loadProject();

  await createBacklogCategory(project.filesystem, category, purpose);

  await project.settle();
}
