import {
  refreshGithubSnapshot,
  type GithubClient,
} from "#metalbrain/planning/issues/api";
import { fetchLabelDiff } from "#metalbrain/planning/issues/labels/operations/fetchLabelDiff.ts";
import type { PlanningHost } from "#metalbrain/planning/issues/host";
import type { DeclaredLabel } from "#metalbrain/planning/issues/labels/types";

export async function pruneLabels(
  host: PlanningHost,
  client: GithubClient,
  declared: Readonly<Record<string, DeclaredLabel>>,
): Promise<{
  readonly deleted: readonly string[];
  readonly refreshed: boolean;
}> {
  const { route, diff } = await fetchLabelDiff(host, client, declared);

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
