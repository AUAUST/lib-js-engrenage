import { posix } from "node:path";

import { flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import {
  listLanguageFiles,
  readEnvironmentLanguages,
  resolveEnvironmentTsconfig,
} from "#project/environments";
import { holdsInstanceFile } from "#tools/typescript/operations/holdsInstanceFile.ts";
import { listActiveInstances } from "#tools/typescript/operations/listActiveInstances.ts";
import type {
  EnvironmentInstance,
  EnvironmentPlacements,
} from "#batiment/environments";
import type { ConfigResolver } from "#project/config";

async function holdsLanguageFile({
  config,
  scope,
  placements,
  instance,
}: {
  config: ConfigResolver;
  scope: ConfigResolver;
  placements: EnvironmentPlacements;
  instance: EnvironmentInstance;
}): Promise<boolean> {
  if (instance.files.length > 0) {
    return true;
  }

  const languages = await readEnvironmentLanguages(scope, instance.environment);

  return holdsInstanceFile({
    config,
    placements,
    instance,
    files: listLanguageFiles(languages),
  });
}

/**
 * Lists the active instances, in every scope, of the environments whose preset
 * has a tsconfig, holding a file in their languages for the tsconfig to check,
 * each with the tsconfig its scope's registration gives and the `file` sync
 * writes for it: its `path` resolved against the instance's scope.
 */
export async function listInstanceTsconfigs(config: ConfigResolver) {
  const { placements, instances } = await listActiveInstances(config);

  const scoped = await awaitAll(
    map(instances, async ({ instance, scope, tsconfig }) => {
      const checked = (
        tsconfig &&
        (await holdsLanguageFile({
          config,
          scope,
          placements,
          instance,
        }))
      );

      return checked ? [{ instance, scope }] : [];
    }),
  );

  return awaitAll(
    map(flat(scoped), async ({ instance, scope }) => {
      const tsconfig = await resolveEnvironmentTsconfig(
        scope,
        instance.environment,
      );

      return {
        instance,
        tsconfig,
        file: tsconfig.file === undefined
          ? undefined
          : posix.join(instance.scope, tsconfig.file),
      };
    }),
  );
}
