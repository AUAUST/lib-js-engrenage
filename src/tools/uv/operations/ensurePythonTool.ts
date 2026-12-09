import { spawnUv } from "#tools/uv/operations/spawnUv.ts";
import type { Directory } from "#types";

/**
 * Checks that the Python project `cwd` belongs to depends on `tool`, at the
 * version its uv lockfile pins.
 *
 * @throws When the project lacks `tool`, or uv cannot read the project.
 */
export async function ensurePythonTool(
  cwd: Directory,
  tool: string,
  signal?: AbortSignal,
): Promise<void> {
  const {
    status,
    stdout,
    stderr,
  } = await spawnUv(["tree", "--quiet", "--package", tool], { cwd, signal });

  if (status !== 0) {
    throw new Error(`uv cannot read the Python project in ${cwd}`, {
      cause: new Error(stderr.trim()),
    });
  }

  // @debt reads a missing dependency from `uv tree --package` printing nothing, uv's output rather than a documented contract
  if (stdout.trim() === "") {
    throw new Error(
      `${tool} is not a dependency of the Python project in ${cwd}: add it with \`pnpm engrenage uv add --dev ${tool}\``,
    );
  }
}
