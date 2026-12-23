import { getRunContext } from "@auaust/extendo";

import {
  checkIssueTree,
  createGithubClient,
  formatIssueTreeCheck,
  resolveCurrentRepository,
  resolveIssueCheckouts,
  resolveIssueReference,
} from "#metalbrain/planning";
import { loadRunConfig } from "#tools/extendo";
import { loadPlanningHost } from "#tools/metalbrain";
import { readLinkedCheckouts } from "#tools/pnpm";

export default async function (
  reference: string,
  { depth, checkout }: { depth: number; checkout: readonly string[] },
): Promise<void> {
  const host = await loadPlanningHost(await loadRunConfig());

  const { root } = host.workspace;

  const {
    git,
    options: { contract: contractNames, repositories },
  } = host;

  const [current, registry, checkouts] = await Promise.all([
    resolveCurrentRepository(git, root),
    repositories(),
    readLinkedCheckouts(root).then((linked) => {
      return resolveIssueCheckouts(
        {
          git,
          root,
          repositories,
          linked,
        },
        checkout,
      );
    }),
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
