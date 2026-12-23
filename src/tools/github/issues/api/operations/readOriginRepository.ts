import { parseRepository } from "#foundation/references";
import { readOriginUrl } from "#tools/git";
import type { Directory } from "#types";

export async function readOriginRepository(
  root: Directory,
): Promise<string | undefined> {
  const url = await readOriginUrl(root);

  return url === undefined ? undefined : parseRepository(url);
}
