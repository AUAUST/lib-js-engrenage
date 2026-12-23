import { parseRepository } from "#foundation/references";
import type { GitReader } from "#tools/github/issues/host";
import type { Directory } from "#types";

export async function readOriginRepository(
  git: GitReader,
  root: Directory,
): Promise<string | undefined> {
  const url = await git.readOriginUrl(root);

  return url === undefined ? undefined : parseRepository(url);
}
