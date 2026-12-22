import { getRunContext } from "@auaust/extendo";

import { loadRunConfig } from "#tools/extendo";
import {
  renderIssueSearch,
  searchIssues,
  type IssueSearchState,
} from "#tools/github";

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
