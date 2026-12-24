import { getRunContext } from "@auaust/extendo";

import {
  renderIssueSearch,
  searchIssues,
  type IssueSearchState,
} from "#metalbrain/planning";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  query: string | undefined,
  { state, repo }: { state: IssueSearchState; repo?: string | undefined },
): Promise<void> {
  const { reporter } = getRunContext();

  const project = await host.loadProject();

  const planning = await project.loadPlanning();

  reporter.log(
    renderIssueSearch(
      await searchIssues(planning, {
        query,
        state,
        short: repo,
      }),
    ),
  );
}
