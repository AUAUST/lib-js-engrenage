import {
  refreshGithubSnapshot,
  type GithubClient,
} from "#metalbrain/planning/issues/api";
import { fetchLabelDiff } from "#metalbrain/planning/issues/labels/operations/fetchLabelDiff.ts";
import type { PlanningHost } from "#metalbrain/planning/issues/host";
import type {
  DeclaredLabel,
  LabelDiff,
} from "#metalbrain/planning/issues/labels/types";

export async function syncLabels(
  host: PlanningHost,
  client: GithubClient,
  declared: Readonly<Record<string, DeclaredLabel>>,
  { check }: { readonly check: boolean },
): Promise<{ readonly diff: LabelDiff; readonly refreshed: boolean }> {
  const { route, diff } = await fetchLabelDiff(host, client, declared);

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
