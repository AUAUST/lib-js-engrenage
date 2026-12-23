import { getRunContext } from "@auaust/extendo";

import {
  renderIssueSearch,
  searchIssues,
  type IssueSearchState,
} from "#metalbrain/planning";
import { loadRunConfig } from "#tools/extendo";
import { loadPlanningHost } from "#tools/metalbrain";

export default async function (
  query: string | undefined,
  { state, repo }: { state: IssueSearchState; repo?: string | undefined },
): Promise<void> {
  const { reporter } = getRunContext();

  const host = await loadPlanningHost(await loadRunConfig());

  reporter.log(
    renderIssueSearch(
      await searchIssues(host, {
        query,
        state,
        short: repo,
      }),
    ),
  );
}
