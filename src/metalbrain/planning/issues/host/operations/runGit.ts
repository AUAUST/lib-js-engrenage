import { createExecutable } from "@auaust/extendo/executables";

import type { Directory } from "#types";

const git = createExecutable("git");

/**
 * Runs `git` with `args` in `root` and returns its output.
 *
 * @throws {ExecutableError} It ends with an exit code `passing` lacks, by
 * default any but 0.
 */
export async function runGit(
  root: Directory,
  args: readonly string[],
  {
    input,
    passing,
  }: {
    input?: string;
    passing?: readonly number[];
  } = {},
): Promise<string> {
  const { stdout } = await git(args, {
    cwd: root,
    input,
    passing,
  });

  return stdout;
}
