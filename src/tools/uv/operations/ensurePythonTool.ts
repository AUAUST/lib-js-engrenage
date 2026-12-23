import coerce from "semver/functions/coerce.js";
import satisfies from "semver/functions/satisfies.js";

import { spawnUv } from "#tools/uv/operations/spawnUv.ts";
import type { Directory } from "#types";

/**
 * Checks that the Python project `cwd` belongs to depends on `tool`, at the
 * version its uv lockfile pins, within the semver range `version` when given.
 *
 * @throws When the project lacks `tool`, its version is outside `version`, or
 * uv cannot read the project.
 */
export async function ensurePythonTool(
  cwd: Directory,
  tool: string,
  {
    version,
    signal,
  }: { version?: string | undefined; signal?: AbortSignal } = {},
): Promise<void> {
  const {
    exitCode,
    stdout,
    stderr,
  } = await spawnUv(["tree", "--quiet", "--package", tool, "--depth", "0"], {
    cwd,
    signal,
  });

  if (exitCode !== 0) {
    throw new Error(`uv cannot read the Python project in ${cwd}`, {
      cause: new Error(stderr.trim()),
    });
  }

  // @debt reads a missing dependency from `uv tree --package` printing nothing, and its version from the `<name> v<version>` line it prints otherwise, uv's output rather than a documented contract
  if (stdout.trim() === "") {
    throw new Error(
      `${tool} is not a dependency of the Python project in ${cwd}: add it with \`pnpm engrenage uv add --dev ${tool}\``,
    );
  }

  if (version === undefined) {
    return;
  }

  const locked = /^\S+ v(?<locked>\S+)/u.exec(stdout.trim())?.groups?.[
    "locked"
  ];

  const parsed = locked === undefined ? null : coerce(locked);

  if (parsed === null || !satisfies(parsed, version)) {
    throw new Error(
      `The Python project in ${cwd} locks ${tool} ${locked ?? "at an unknown version"}, outside ${version}: upgrade it with \`pnpm engrenage uv add --dev "${tool}${version}"\``,
    );
  }
}
