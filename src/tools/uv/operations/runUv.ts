import { getRunContext } from "@auaust/extendo";

import { resolveInvocationDirectory } from "#tools/pnpm";
import { spawnUv } from "#tools/uv/operations/spawnUv.ts";

/**
 * Runs uv with `args` as given, from the directory the command was invoked in,
 * sharing the terminal, and exits with its status.
 *
 * @throws When uv is not installed.
 */
export async function runUv(args: readonly string[]): Promise<void> {
  const { signal } = getRunContext();

  const { exitCode = 1 } = await spawnUv(args, {
    cwd: resolveInvocationDirectory(process.env, process.cwd()),
    stdio: "inherit",
    signal,
  });

  process.exitCode = exitCode;
}
