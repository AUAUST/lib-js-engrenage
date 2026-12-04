import type { fetchRepositoryLabels } from "#tools/github/issues/api/operations/fetchRepositoryLabels.ts";

export type RepositoryLabel = Awaited<
  ReturnType<typeof fetchRepositoryLabels>
>[number];
