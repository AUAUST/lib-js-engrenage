import { readObject } from "#tools/git/operations/readObject.ts";
import type { Directory } from "#types";

export async function readCommit(
  root: Directory,
  revision: string,
): Promise<string | undefined> {
  return readObject(root, revision, "commit");
}
