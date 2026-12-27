import { posix } from "node:path";

import { filter, includes, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { max } from "@auaust/toolkit/math";
import { startsWith } from "@auaust/toolkit/string";

import {
  getFileEnvironment,
  type EnvironmentInstance,
} from "#batiment/environments";
import { listTsconfigRegistrations } from "#project/environments/operations/listTsconfigRegistrations.ts";
import { resolveEnvironmentTsconfig } from "#project/environments/operations/resolveEnvironmentTsconfig.ts";
import type { ConfigResolver } from "#project/config";
import type { File } from "#types";

/**
 * The length of the placement of `instance` covering `file`, `-1` when none does.
 */
function measureCoverage(instance: EnvironmentInstance, file: File): number {
  if (includes(instance.files, file)) {
    return file.length;
  }

  return max(
    -1,
    ...map(
      filter(instance.dirs, (dir) => {
        return startsWith(file, `${dir}/`);
      }),
      (dir) => {
        return dir.length;
      },
    ),
  );
}

async function resolveInstanceTsconfig(
  config: ConfigResolver,
  instance: EnvironmentInstance,
): Promise<File | undefined> {
  const scope = await config.context.scope(instance.scope);

  const registrations = await listTsconfigRegistrations(scope);

  if (!some(registrations, ({ name }) => name === instance.environment)) {
    return;
  }

  const {
    file,
  } = await resolveEnvironmentTsconfig(scope, instance.environment);

  return file === undefined ? undefined : posix.join(instance.scope, file);
}

/**
 * Creates the lookup of the environment tsconfig holding a root-relative
 * file: that of the environment instance whose placement decides the file's
 * environment; `undefined` when that environment has no tsconfig or no
 * environment covers the file.
 */
export async function createEnvironmentTsconfigFinder(
  config: ConfigResolver,
): Promise<(file: File) => File | undefined> {
  const context = await config.resolve("structure.context");

  const { environments } = await context.discover();

  const tsconfigs = new Map(
    await awaitAll(
      map(environments.instances, async (instance) => {
        return [
          instance,
          await resolveInstanceTsconfig(config, instance),
        ] as const;
      }),
    ),
  );

  return function findTsconfig(file) {
    const environment = getFileEnvironment(environments.placements, file);

    let covering: EnvironmentInstance | undefined;

    let coverage = -1;

    for (const instance of environments.instances) {
      const length = instance.environment === environment
        ? measureCoverage(instance, file)
        : -1;

      if (length <= coverage) {
        continue;
      }

      covering = instance;

      coverage = length;
    }

    return covering === undefined ? undefined : tsconfigs.get(covering);
  };
}
