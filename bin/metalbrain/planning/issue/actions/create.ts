import { createDraft } from "#metalbrain/planning";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  type: string,
  options: {
    slug?: string | undefined;
    repo?: string | undefined;
    parent?: string | undefined;
    after?: string | undefined;
  },
): Promise<void> {
  const project = await host.loadProject();

  await createDraft(await project.loadPlanning(), type, options);

  await project.settle();
}
