import {
  findRegisteredRepository,
  parseRepository,
} from "#foundation/references";
import type { GitReader } from "#metalbrain/planning/issues/host";
import type { Directory } from "#types";

export async function resolveRepository(
  {
    git,
    root,
    repositories,
  }: {
    git: GitReader;
    root: Directory;
    repositories(): Promise<ReadonlyMap<string, string>>;
  },
  explicit?: string,
): Promise<string> {
  if (explicit !== undefined) {
    return (
      parseRepository(explicit) ??
      findRegisteredRepository(await repositories(), explicit).repository
    );
  }

  const current = await git.readRepository(root);

  if (current === undefined) {
    throw new Error(
      "Cannot tell the GitHub repository: pass --repo <owner/repo or short name>, set `repository` in package.json or add an `origin` remote",
    );
  }

  return current;
}
