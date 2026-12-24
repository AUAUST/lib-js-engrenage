import { getRunContext } from "@auaust/extendo";

import {
  checkIssueTree,
  createGithubClient,
  formatIssueTreeCheck,
  resolveIssueReference,
} from "#metalbrain/planning";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  reference: string,
  { depth, checkout }: { depth: number; checkout: readonly string[] },
): Promise<void> {
  const project = await host.loadProject();

  const {
    git,
    repositoryOption,
    workspace: { root },
    options: { contract: contractNames, repositories },
  } = await project.loadPlanning();

  const [current, registry, checkouts] = await Promise.all([
    git.readRepository(root),
    repositories(),
    project.loadCheckouts(checkout),
  ]);

  const {
    repository,
    number,
  } = resolveIssueReference(reference, "walk check", {
    repository: current,
    registry,
    repositoryOption,
  });

  const check = await checkIssueTree(
    {
      repository,
      client: await createGithubClient(),
      contractNames,
    },
    number,
    {
      checkouts,
      planDepth: depth,
    },
  );

  for (const line of formatIssueTreeCheck(check)) {
    getRunContext().reporter.log(line);
  }

  if (!check.finished && check.ready.length === 0) {
    process.exitCode = 1;
  }
}
