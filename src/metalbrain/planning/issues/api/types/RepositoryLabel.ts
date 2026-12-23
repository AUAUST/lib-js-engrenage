import type { fetchRepositoryLabels } from "#metalbrain/planning/issues/api/operations/fetchRepositoryLabels.ts";

export type RepositoryLabel = Awaited<
  ReturnType<typeof fetchRepositoryLabels>
>[number];
