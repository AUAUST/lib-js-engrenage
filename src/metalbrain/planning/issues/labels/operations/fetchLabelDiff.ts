import { keys } from "@auaust/toolkit/object";

import {
  fetchRepositoryLabels,
  requireCurrentRepository,
  resolveCurrentRepository,
  splitRepository,
  type GithubClient,
} from "#metalbrain/planning/issues/api";
import { diffLabels } from "#metalbrain/planning/issues/labels/utils/diffLabels.ts";
import type { PlanningHost } from "#metalbrain/planning/issues/host";
import type {
  DeclaredLabel,
  LabelDiff,
} from "#metalbrain/planning/issues/labels/types";

export async function fetchLabelDiff(
  { git, workspace }: PlanningHost,
  client: GithubClient,
  declared: Readonly<Record<string, DeclaredLabel>>,
): Promise<{
  readonly route: { readonly owner: string; readonly repo: string };
  readonly diff: LabelDiff;
}> {
  if (keys(declared).length === 0) {
    throw new Error(
      "github.labels is empty: declare the repository's labels first",
    );
  }

  const repository = requireCurrentRepository(
    await resolveCurrentRepository(git, workspace.root),
    "Reading labels",
  );

  const existing = await fetchRepositoryLabels(client, repository);

  return {
    route: splitRepository(repository),
    diff: diffLabels(declared, existing),
  };
}
