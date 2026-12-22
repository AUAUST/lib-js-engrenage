import { getRunContext } from "@auaust/extendo";

import { loadRunConfig } from "#tools/extendo";
import {
  checkIssueTree,
  createGithubClient,
  formatIssueTreeCheck,
  resolveCurrentRepository,
  resolveIssueCheckouts,
  resolveIssueReference,
} from "#tools/github";
import { readLinkedCheckouts } from "#tools/pnpm";

export default async function (
  reference: string,
  { depth, checkout }: { depth: number; checkout: readonly string[] },
): Promise<void> {
  const config = await loadRunConfig();

  const { root } = config.context;

  const {
    repositories,
    contract: contractNames,
  } = await config.resolve("github");

  const [current, registry, checkouts] = await Promise.all([
    resolveCurrentRepository(root),
    repositories(),
    readLinkedCheckouts(root).then((linked) => {
      return resolveIssueCheckouts(
        {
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
