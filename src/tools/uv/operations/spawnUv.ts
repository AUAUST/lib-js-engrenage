import { createExecutable, ExecutableError } from "@auaust/extendo/executables";
import { hasErrorCode } from "@auaust/toolkit/error";

import { uv } from "#tools/uv/constants";
import type { Directory } from "#types";

/**
 * Runs uv with `args` from `cwd`, capturing its output unless `stdio`
 * shares the terminal.
 *
 * @returns How uv ended, without an exit code when a signal killed it.
 * @throws When uv is not installed, or cannot be spawned.
 */
export async function spawnUv(
  args: readonly string[],
  options: {
    cwd: Directory;
    stdio?: "inherit";
    signal?: AbortSignal | undefined;
  },
): Promise<Pick<ExecutableError, "exitCode" | "stdout" | "stderr">> {
  try {
    return await createExecutable(uv)(args, options);
  } catch (error) {
    if (!(error instanceof ExecutableError)) {
      throw error;
    }

    if (error.reason !== "unstarted") {
      return error;
    }

    if (hasErrorCode(error.cause, "ENOENT")) {
      throw new Error(
        "uv is not installed: install it (https://docs.astral.sh/uv/getting-started/installation/) to run Python projects",
        { cause: error },
      );
    }

    throw error;
  }
}
