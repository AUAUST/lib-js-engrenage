import { getRunContext } from "#nexus/cli/index";
import { renderIssueSearch, searchIssues } from "#tools/github/index";
import { loadValidatedConfig } from "#workflows/config/index";

export default async function (
  query: string | undefined,
  {
    state,
    repo,
  }: { state: "open" | "closed" | "all"; repo?: string | undefined },
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadValidatedConfig(process.cwd(), { reporter });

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
