import {
  findRegisteredRepository,
  parseRepository,
} from "#foundation/references";
import { resolveCurrentRepository } from "#tools/github/issues/api/operations/resolveCurrentRepository.ts";
import type { Directory } from "#types";

export async function resolveRepository(
  {
    root,
    repositories,
  }: {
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

  const current = await resolveCurrentRepository(root);

  if (current === undefined) {
    throw new Error(
      "Cannot tell the GitHub repository: pass --repo <owner/repo or short name>, set `repository` in package.json or add an `origin` remote",
    );
  }

  return current;
}
