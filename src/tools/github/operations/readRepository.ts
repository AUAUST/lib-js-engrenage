import { readOriginRepository } from "#tools/git";
import { readManifestRepository } from "#tools/github/operations/readManifestRepository.ts";
import type { Directory } from "#types";

/**
 * The current GitHub repository of `root`, as `owner/repo`: the one `package.json`
 * states before the one `origin` names; `undefined` without either.
 */
export async function readRepository(
  root: Directory,
): Promise<string | undefined> {
  return (
    (await readManifestRepository(root)) ?? (await readOriginRepository(root))
  );
}
