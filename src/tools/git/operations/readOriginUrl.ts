import { trim } from "@auaust/toolkit/string";

import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory } from "#types";

/**
 * The URL of the `origin` remote of the checkout holding `root`; `undefined`
 * without one.
 */
export async function readOriginUrl(
  root: Directory,
): Promise<string | undefined> {
  try {
    const url = await runGit(root, ["remote", "get-url", "origin"]);

    return trim(url);
  } catch {
    // @debt treats any git failure as a missing `origin` remote instead of telling a missing remote from a git failure
    return;
  }
}
