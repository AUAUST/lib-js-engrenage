import { getRunContext } from "@auaust/extendo";

import { resolveInvocationDirectory } from "#tools/pnpm";
import { ensurePythonTool } from "#tools/uv/operations/ensurePythonTool.ts";
import { spawnUv } from "#tools/uv/operations/spawnUv.ts";

/**
 * Runs the Python project's `tool` through `uv run` with `args` as given,
 * from the directory the command was invoked in, sharing the terminal, and
 * exits with its status.
 *
 * @throws When uv is not installed, or the project lacks `tool` or locks it
 * outside the semver range `version`.
 */
export async function runPythonTool(
  tool: string,
  args: readonly string[],
  { version }: { version?: string } = {},
): Promise<void> {
  const { signal } = getRunContext();

  const cwd = resolveInvocationDirectory(process.env, process.cwd());

  await ensurePythonTool(cwd, tool, { version, signal });

  const { exitCode = 1 } = await spawnUv(["run", tool, ...args], {
    cwd,
    stdio: "inherit",
    signal,
  });

  process.exitCode = exitCode;
}
