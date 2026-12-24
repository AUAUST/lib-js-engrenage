import { createGithubClient, fetchGithubSnapshot } from "#metalbrain/planning";
import type { CommandHost } from "#metalbrain/commands";

export default async function (host: CommandHost): Promise<void> {
  const project = await host.loadProject();

  await fetchGithubSnapshot(
    await project.loadPlanning(),
    await createGithubClient(),
  );

  await project.settle();
}
