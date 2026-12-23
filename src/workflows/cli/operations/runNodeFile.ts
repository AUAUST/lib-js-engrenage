import { createExecutable, ExecutableError } from "@auaust/extendo/executables";

import type { Directory, File } from "#types";

/**
 * Runs `file` with `args` in a Node process of the running Node, sharing the
 * terminal, in `cwd`; a signal killing it is raised again on the running process.
 *
 * @returns The exit code, 1 when a signal killed it.
 * @throws {unknown} The reason of `signal` when it aborts the run, or the
 * `ExecutableError` of a process that did not start.
 */
export async function runNodeFile(
  file: File,
  args: readonly string[],
  { cwd, signal }: { cwd: Directory; signal: AbortSignal },
): Promise<number> {
  try {
    const { exitCode } = await createExecutable(process.execPath)(
      [file, ...args],
      {
        cwd,
        signal,
        stdio: "inherit",
        passing: "any",
      },
    );

    return exitCode;
  } catch (error) {
    if (!(error instanceof ExecutableError) || error.signal === undefined) {
      throw error;
    }

    process.kill(process.pid, error.signal);

    return 1;
  }
}
