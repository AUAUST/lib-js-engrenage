import { getRunContext } from "#nexus/cli/index.ts";
import {
  checkIssueTree,
  createGithubClient,
  formatIssueTreeCheck,
  resolveIssueCheckouts,
  resolveRepository,
} from "#tools/github/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";
import { readLinkedCheckouts } from "#tools/pnpm/index.ts";

export default async function (
  number: number,
  {
    repo,
    depth,
    checkout,
  }: { repo?: string | undefined; depth: number; checkout: readonly string[] },
): Promise<void> {
  const config = await loadRunConfig();

  const { root } = config.context;

  const {
    repositories,
    contract: contractNames,
  } = await config.resolve("github");

  const [repository, checkouts] = await Promise.all([
    resolveRepository({ root, repositories }, repo),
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
