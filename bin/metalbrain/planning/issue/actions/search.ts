import { getRunContext } from "#nexus/cli";
import {
  renderIssueSearch,
  searchIssues,
  type IssueSearchState,
} from "#tools/github";
import { loadRunConfig } from "#tools/nexus";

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
