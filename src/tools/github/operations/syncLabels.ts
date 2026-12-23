import { fetchLabelDiff } from "#tools/github/operations/fetchLabelDiff.ts";
import { refreshGithubSnapshot } from "#tools/github/operations/refreshGithubSnapshot.ts";
import type { LoadedConfig } from "#project/config";
import type { GithubClient } from "#tools/github/issues/api";
import type { PlanningHost } from "#tools/github/issues/host";
import type { LabelDiff } from "#tools/github/types";

export async function syncLabels(
  config: LoadedConfig,
  host: PlanningHost,
  client: GithubClient,
  { check }: { readonly check: boolean },
): Promise<{ readonly diff: LabelDiff; readonly refreshed: boolean }> {
  const { route, diff } = await fetchLabelDiff(config, client);

  if (check || (diff.create.length === 0 && diff.update.length === 0)) {
    return { diff, refreshed: false };
  }

  for (const { name, description, color } of diff.create) {
    await client.request("POST /repos/{owner}/{repo}/labels", {
      ...route,
      name,
      description,
      color,
    });
  }

  for (const { name, description, color, current } of diff.update) {
    await client.request("PATCH /repos/{owner}/{repo}/labels/{name}", {
      ...route,
      name: current,
      new_name: name,
      description,
      color,
    });
  }

  const refreshed = await refreshGithubSnapshot(host, client);

  return { diff, refreshed };
}
