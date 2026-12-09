import { get } from "@auaust/toolkit/object";

import { spawnProcess } from "#foundation/processes";
import { getRunContext } from "#nexus/cli";
import { resolveInvocationDirectory } from "#tools/pnpm";
import { uv } from "#tools/uv/constants";

/**
 * Runs uv with `args` as given, from the directory the command was invoked in,
 * sharing the terminal, and exits with its status.
 *
 * @throws When uv is not installed.
 */
export async function runUv(args: readonly string[]): Promise<void> {
  const { signal } = getRunContext();

  const { status, error } = await spawnProcess(uv, args, {
    cwd: resolveInvocationDirectory(process.env, process.cwd()),
    stdio: "inherit",
    signal,
  });

  if (get(error, "code") === "ENOENT") {
    throw new Error(
      "uv is not installed: install it (https://docs.astral.sh/uv/getting-started/installation/) to run Python projects",
    );
  }

  if (error !== undefined) {
    throw error;
  }

  process.exitCode = status ?? 1;
}
