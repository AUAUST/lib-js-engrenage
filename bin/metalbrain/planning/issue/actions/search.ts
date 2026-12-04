import { getRunContext } from "#nexus/cli/index.ts";
import {
  renderIssueSearch,
  searchIssues,
  type IssueSearchState,
} from "#tools/github/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (
  query: string | undefined,
  { state, repo }: { state: IssueSearchState; repo?: string | undefined },
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  reporter.log(
    renderIssueSearch(
      await searchIssues(config, {
        query,
        state,
        short: repo,
      }),
    ),
  );
}
