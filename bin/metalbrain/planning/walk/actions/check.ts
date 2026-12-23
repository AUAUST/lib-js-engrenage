import { getRunContext } from "@auaust/extendo";

import {
  checkIssueTree,
  createGithubClient,
  formatIssueTreeCheck,
  resolveCurrentRepository,
  resolveIssueReference,
} from "#metalbrain/planning";
import { loadRunConfig } from "#tools/extendo";
import { loadIssueCheckouts, loadPlanningHost } from "#tools/metalbrain";

export default async function (
  reference: string,
  { depth, checkout }: { depth: number; checkout: readonly string[] },
): Promise<void> {
  const config = await loadRunConfig();

  const {
    git,
    workspace: { root },
    options: { contract: contractNames, repositories },
  } = await loadPlanningHost(config);

  const [current, registry, checkouts] = await Promise.all([
    resolveCurrentRepository(git, root),
    repositories(),
    loadIssueCheckouts(config, root, checkout),
  ]);

  const { repository, number } = resolveIssueReference(
    reference,
    "walk check",
    { repository: current, registry },
  );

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
