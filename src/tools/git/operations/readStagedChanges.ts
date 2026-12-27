import { split, startsWith } from "@auaust/toolkit/string";

import { runGit } from "#tools/git/operations/runGit.ts";
import type { StagedChanges } from "#tools/git/types";
import type { Directory, File } from "#types";

const diffArguments = [
  "-c",
  "core.quotePath=false",
  "diff",
  "--cached",
  "--relative",
  "--no-color",
  "--no-ext-diff",
  "--unified=0",
] as const;

function readPath(line: string, prefix: string): File | undefined {
  const path = line.slice(4).replace(/\t$/u, "");

  return path === "/dev/null" ? undefined : path.slice(prefix.length);
}

/**
 * The files the staged changes touch and the lines they add, read from one
 * `git diff --cached`, paths relative to `root`.
 *
 * @throws {Error} When git fails.
 */
export async function readStagedChanges(
  root: Directory,
): Promise<StagedChanges> {
  const output = await runGit(root, diffArguments);

  const files: File[] = [];
  const added: string[] = [];

  let header = false;
  let removed: File | undefined;

  for (const line of split(output, "\n")) {
    if (startsWith(line, "diff --git ")) {
      header = true;
      removed = undefined;
    } else if (header && startsWith(line, "--- ")) {
      removed = readPath(line, "a/");
    } else if (header && startsWith(line, "+++ ")) {
      const file = readPath(line, "b/") ?? removed;

      if (file !== undefined) {
        files.push(file);
      }
    } else if (startsWith(line, "@@")) {
      header = false;
    } else if (!header && startsWith(line, "+")) {
      added.push(line.slice(1));
    }
  }

  return { files, added };
}
