import { get } from "@auaust/toolkit/object";

import { spawnProcess, type ProcessResult } from "#foundation/processes";
import { uv } from "#tools/uv/constants";
import type { Directory } from "#types";

/**
 * Runs uv with `args` from `cwd`, capturing its output unless `stdio`
 * shares the terminal.
 *
 * @throws When uv is not installed, or cannot be spawned.
 */
export async function spawnUv(
  args: readonly string[],
  options: {
    cwd: Directory;
    stdio?: "inherit";
    signal?: AbortSignal | undefined;
  },
): Promise<ProcessResult> {
  const result = await spawnProcess(uv, args, options);

  if (get(result.error, "code") === "ENOENT") {
    throw new Error(
      "uv is not installed: install it (https://docs.astral.sh/uv/getting-started/installation/) to run Python projects",
    );
  }

  if (result.error !== undefined) {
    throw result.error;
  }

  return result;
}
