import { readManifestRepository } from "#tools/github/issues/api/operations/readManifestRepository.ts";
import { readOriginRepository } from "#tools/github/issues/api/operations/readOriginRepository.ts";
import type { Directory } from "#types/Directory.ts";

export async function resolveCurrentRepository(
  root: Directory,
): Promise<string | undefined> {
  return (
    (await readManifestRepository(root)) ?? (await readOriginRepository(root))
  );
}
