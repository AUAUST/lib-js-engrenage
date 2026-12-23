import { fetchLabelDiff } from "#tools/github/operations/fetchLabelDiff.ts";
import { refreshGithubSnapshot } from "#tools/github/operations/refreshGithubSnapshot.ts";
import type { LoadedConfig } from "#project/config";
import type { GithubClient } from "#tools/github/issues/api";
import type { PlanningHost } from "#tools/github/issues/host";

export async function pruneLabels(
  config: LoadedConfig,
  host: PlanningHost,
  client: GithubClient,
): Promise<{
  readonly deleted: readonly string[];
  readonly refreshed: boolean;
}> {
  const { route, diff } = await fetchLabelDiff(config, client);

  if (diff.extra.length === 0) {
    return { deleted: diff.extra, refreshed: false };
  }

  for (const name of diff.extra) {
    await client.request("DELETE /repos/{owner}/{repo}/labels/{name}", {
      ...route,
      name,
    });
  }

  const refreshed = await refreshGithubSnapshot(host, client);

  return { deleted: diff.extra, refreshed };
}
