import { readManifestRepository } from "#metalbrain/planning/issues/api/operations/readManifestRepository.ts";
import { readOriginRepository } from "#metalbrain/planning/issues/api/operations/readOriginRepository.ts";
import type { GitReader } from "#metalbrain/planning/issues/host";
import type { Directory } from "#types";

export async function resolveCurrentRepository(
  git: GitReader,
  root: Directory,
): Promise<string | undefined> {
  return (
    (await readManifestRepository(root)) ??
    (await readOriginRepository(git, root))
  );
}
