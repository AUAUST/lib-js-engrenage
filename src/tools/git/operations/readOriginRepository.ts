import { parseRepository } from "#foundation/references";
import { readOriginUrl } from "#tools/git/operations/readOriginUrl.ts";
import type { Directory } from "#types";

/**
 * The GitHub repository, as `owner/repo`, the `origin` remote of the checkout
 * holding `root` names; `undefined` without one.
 */
export async function readOriginRepository(
  root: Directory,
): Promise<string | undefined> {
  const url = await readOriginUrl(root);

  return url === undefined ? undefined : parseRepository(url);
}
