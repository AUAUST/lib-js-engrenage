import { filter, flat, join, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { endsWith } from "@auaust/toolkit/string";

import { everyTypescriptExtension } from "#batiment/typescript/constants";
import { withExtensions } from "#foundation/filesystem";
import { hasOption } from "#foundation/processes";
import {
  tscBuildOptions,
  tscProjectOptions,
} from "#tools/typescript/constants";
import { holdsInstanceFile } from "#tools/typescript/operations/holdsInstanceFile.ts";
import { listActiveInstances } from "#tools/typescript/operations/listActiveInstances.ts";
import { partitionInstanceTsconfigs } from "#tools/typescript/operations/partitionInstanceTsconfigs.ts";
import { resolveTscProjectArguments } from "#tools/typescript/operations/resolveTscProjectArguments.ts";
import { describeSkippedInstance } from "#tools/typescript/utils/describeSkippedInstance.ts";
import type { LoadedConfig } from "#project/config";
import type { SkippedInstance } from "#tools/typescript/types";

async function listUnconfiguredInstances(
  config: LoadedConfig,
): Promise<readonly SkippedInstance[]> {
  const { placements, instances } = await listActiveInstances(config);

  const unconfigured = await awaitAll(
    map(
      filter(instances, ({ tsconfig }) => {
        return !tsconfig;
      }),
      async ({ instance }) => {
        const holdsTypescript = (
          some(instance.files, (file) => {
            return some(everyTypescriptExtension, (extension) => {
              return endsWith(file, extension);
            });
          }) ||
          (await holdsInstanceFile({
            config,
            placements,
            instance,
            files: [withExtensions("**/*", everyTypescriptExtension)],
          }))
        );

        return holdsTypescript ? [{ instance, reason: "no tsconfig" }] : [];
      },
    ),
  );

  return flat(unconfigured);
}

function describe(skipped: readonly SkippedInstance[]): string[] {
  return map(skipped, ({ instance, reason }) => {
    return describeSkippedInstance(instance, reason);
  });
}

async function listSkippedTsconfigs(config: LoadedConfig): Promise<{
  skipped: readonly string[];
  skippedTests: readonly string[];
}> {
  const [{ checked, skipped }, unconfigured] = await awaitAll([
    partitionInstanceTsconfigs(config),
    listUnconfiguredInstances(config),
  ]);

  const unchecked = [...skipped, ...unconfigured];

  if (checked.length === 0) {
    throw new Error(
      unchecked.length === 0
        ? "No environment is type-checked: none holds a file in its languages"
        : `No environment is type-checked: ${join(describe(unchecked), ", ")}`,
    );
  }

  // @debt the tests environment is matched by its literal name, as across the codebase: no constant or registration field marks the environment Vitest runs
  function isTests({ instance }: SkippedInstance): boolean {
    return instance.environment === "tests";
  }

  return {
    skipped: describe(filter(unchecked, (entry) => !isTests(entry))),
    skippedTests: describe(filter(unchecked, isTests)),
  };
}

/**
 * The arguments of each `tsc` run checking an instance tsconfig the base tsconfig
 * references, with a description of each instance it skips, those holding
 * TypeScript files without a tsconfig included, the tests environment's apart
 * since nothing else checks their types; `args` naming a project run alone,
 * as given, skipping none.
 *
 * @throws When `args` name no project and no instance tsconfig is checked.
 */
export async function resolveTscArguments(
  config: LoadedConfig,
  args: readonly string[],
): Promise<{
  runs: string[][];
  skipped: readonly string[];
  skippedTests: readonly string[];
}> {
  const { skipped, skippedTests } = (
    hasOption(args, [...tscBuildOptions, ...tscProjectOptions])
  )
    ? { skipped: [], skippedTests: [] }
    : await listSkippedTsconfigs(config);

  return {
    runs: await resolveTscProjectArguments(
      config,
      args,
      await config.resolve("tsconfigPath"),
    ),
    skipped,
    skippedTests,
  };
}
