import { stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

import { isMissingFile } from "#metalbrain/hooks/utils/isMissingFile.ts";
import type { Directory } from "#types";

const gitEntry = ".git";

/**
 * The checkout holding `directory`, with whether it is a linked worktree;
 * `undefined` outside a repository.
 */
export async function findCheckout(
  directory: Directory,
): Promise<{ root: Directory; linked: boolean } | undefined> {
  for (let current = resolve(directory); ; current = dirname(current)) {
    try {
      const entry = await stat(join(current, gitEntry));

      return { root: current, linked: entry.isFile() };
    } catch (error) {
      if (!isMissingFile(error)) {
        throw error;
      }
    }

    if (dirname(current) === current) {
      return;
    }
  }
}
