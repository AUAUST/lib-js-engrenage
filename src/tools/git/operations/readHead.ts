import { readCommit } from "#tools/git/operations/readCommit.ts";
import type { Directory } from "#types";

export async function readHead(root: Directory): Promise<string | undefined> {
  return readCommit(root, "HEAD");
}
