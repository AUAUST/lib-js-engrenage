import { readManifestRepository } from "#tools/github/issues/api/operations/readManifestRepository.ts";
import { readOriginRepository } from "#tools/github/issues/api/operations/readOriginRepository.ts";
import type { GitReader } from "#tools/github/issues/host";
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
