import { parseRepository } from "#foundation/references";
import type { GitReader } from "#metalbrain/planning/issues/host";
import type { Directory } from "#types";

export async function readOriginRepository(
  git: GitReader,
  root: Directory,
): Promise<string | undefined> {
  const url = await git.readOriginUrl(root);

  return url === undefined ? undefined : parseRepository(url);
}
