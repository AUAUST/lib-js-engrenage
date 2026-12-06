import { relativeWithin } from "#foundation/filesystem";
import { readCommittedFile } from "#tools/git";
import { findLockedVersion } from "#tools/pnpm";
import { lockfileResource } from "#tools/pnpm/constants";
import type { LoadedConfig } from "#project/config";

/**
 * The version of `name` the lockfile of the project's `HEAD` commit locks:
 * the one installed before an uncommitted upgrade. `undefined` outside a
 * repository, before a first commit, or when that lockfile is missing or locks
 * no version of `name`.
 */
export async function readCommittedVersion(
  config: LoadedConfig,
  name: string,
): Promise<string | undefined> {
  const { root } = config.context;

  const resources = await config.resolve("resources");

  const file = relativeWithin(root, resources.path(lockfileResource));

  // @debt reads the root importer of a lockfile at the project root, so a project nested in a pnpm workspace finds no former version
  const content = await readCommittedFile(root, file);

  return content == null ? undefined : findLockedVersion(content, name, file);
}
