import { resolveCurrentRepository } from "#metalbrain/planning/issues/api/operations/resolveCurrentRepository.ts";
import type { GitReader } from "#metalbrain/planning/issues/host";
import type { Directory } from "#types";

/**
 * The GitHub owners whose repositories agents may write to: the `configured`
 * ones, otherwise the owner of the current repository of `root`, none when it
 * has no GitHub repository.
 */
export async function resolveOwners({
  git,
  root,
  configured,
}: {
  git: GitReader;
  root: Directory;
  configured: readonly string[] | undefined;
}): Promise<readonly string[]> {
  if (configured !== undefined) {
    return configured;
  }

  const repository = await resolveCurrentRepository(git, root);

  const owner = repository?.split("/")[0];

  return owner === undefined ? [] : [owner];
}
