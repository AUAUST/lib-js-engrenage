import { spawn } from "node:child_process";

import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

/**
 * Runs `file` with `args` in a Node process of the running Node, sharing the
 * terminal, in `cwd` when given and resolving modules under `conditions` too; a
 * signal ending it is raised again on the running process.
 *
 * @returns The exit code, 1 when a signal ended it.
 * @throws {unknown} The reason of `signal` when it aborts the run, or
 * the spawn error.
 */
export function runNodeFile(
  file: File,
  args: readonly string[],
  {
    cwd,
    conditions = [],
    signal,
  }: { cwd?: Directory; conditions?: readonly string[]; signal: AbortSignal },
): Promise<number> {
  const options = conditions.map((condition) => `--conditions=${condition}`);

  const child = spawn(process.execPath, [...options, file, ...args], {
    stdio: "inherit",
    signal,
    ...(cwd === undefined ? {} : { cwd }),
  });

  return new Promise((settle, fail) => {
    child.once("error", (error) => {
      if (!child.killed) {
        fail(error);
      }
    });

    child.once("exit", (code, exitSignal) => {
      if (signal.aborted) {
        return void fail(signal.reason);
      }

      if (exitSignal !== null) {
        process.kill(process.pid, exitSignal);
      }

      settle(code ?? 1);
    });
  });
}
