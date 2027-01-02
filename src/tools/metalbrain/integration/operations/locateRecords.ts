import { filter, flatMap } from "@auaust/toolkit/array";
import type { HostedProject } from "@auaust/metalbrain/hosting/v1";

import { loadInstalledProject } from "#tools/metalbrain/adapters/loadInstalledProject.ts";
import { UnconfiguredMetalbrainError } from "#tools/metalbrain/errors/UnconfiguredMetalbrainError.ts";
import { toFileLocation } from "#tools/metalbrain/integration/utils/toFileLocation.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { ConfigResolver, FileLocation } from "#project/config";

/**
 * The project declaring logs, none while it lacks metalbrain's config.
 */
async function findDeclaringProject(
  config: ConfigResolver,
): Promise<HostedProject | undefined> {
  try {
    return await loadInstalledProject(config);
  } catch (error) {
    if (error instanceof UnconfiguredMetalbrainError) {
      return;
    }

    throw error;
  }
}

/**
 * Where metalbrain keeps the files only its check of records reads, the logs the
 * project and the packages it lists declare included.
 *
 * @throws {Error} The declared package is not installed or tells of none, or
 * metalbrain's config is invalid.
 */
export async function locateRecords(
  config: ConfigResolver,
): Promise<FileLocation> {
  const { root } = config.context;

  const { listFiles } = await loadMetalbrain(root, ["listFiles"]);

  const files = await listFiles(await findDeclaringProject(config));

  const globs = flatMap(
    filter(files, ({ recordsCheckOnly }) => recordsCheckOnly),
    (file) => file.globs,
  );

  if (globs.length === 0) {
    throw new Error(
      `The metalbrain package installed in ${root} tells of no file only its check of records reads: update it`,
    );
  }

  return toFileLocation(globs);
}
