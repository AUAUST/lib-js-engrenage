import { createExecutable } from "@auaust/extendo/executables";

import type { Directory } from "#types";

const git = createExecutable("git");

/**
 * What git prints for `args`, run from `root` with `env` added to the process's
 * environment and `input` on its stdin.
 *
 * @throws {ExecutableError} When git does not start, is killed, or exits with a
 * code outside `passing`, `[0]` by default.
 */
export async function runGit(
  root: Directory,
  args: readonly string[],
  {
    env,
    input,
    passing,
  }: {
    env?: Record<string, string> | undefined;
    input?: string;
    passing?: readonly number[];
  } = {},
): Promise<string> {
  const { stdout } = await git(args, {
    cwd: root,
    env: env === undefined ? undefined : { ...process.env, ...env },
    input,
    passing,
  });

  return stdout;
}
