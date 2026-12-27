import { flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { getEnvironmentCoverage } from "#batiment/environments";
import { filesIn } from "#foundation/filesystem";
import { readEnvironmentLanguages } from "#project/environments/operations/readEnvironmentLanguages.ts";
import { listLanguageFiles } from "#project/environments/utils/listLanguageFiles.ts";
import type { ConfigResolver } from "#project/config";
import type { Directories, Directory, Globs } from "#types";

async function listEnvironmentFiles(
  config: ConfigResolver,
  environment: string | undefined,
  dir: Directory,
): Promise<Globs> {
  if (environment === undefined) {
    return [];
  }

  const languages = await readEnvironmentLanguages(config, environment);

  return filesIn([dir], listLanguageFiles(languages));
}

/**
 * Lists the globs of the language files under `dirs`, each directory's from the
 * environment placed at or above it, and each directory placement nested below
 * it from its own environment.
 */
export async function listPlacementGlobs(
  config: ConfigResolver,
  dirs: Directories,
): Promise<Globs> {
  const context = await config.resolve("structure.context");

  const { environments } = await context.discover();

  const globs = await awaitAll(
    map(dirs, async (dir) => {
      const {
        environment,
        nested,
      } = getEnvironmentCoverage(environments.placements, dir);

      const listed = await awaitAll([
        listEnvironmentFiles(config, environment, dir),
        ...map(nested, (placement) => {
          return listEnvironmentFiles(
            config,
            placement.environment,
            placement.dir,
          );
        }),
      ]);

      return flat(listed);
    }),
  );

  return flat(globs);
}
