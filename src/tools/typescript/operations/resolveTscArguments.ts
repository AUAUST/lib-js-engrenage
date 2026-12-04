import { withExtensions } from "#foundation/filesystem/index.ts";
import { hasOption } from "#foundation/processes/index.ts";
import {
  everyTypescriptExtension,
  tscBuildOptions,
  tscProjectOptions,
} from "#tools/typescript/constants.ts";
import { holdsInstanceFile } from "#tools/typescript/operations/holdsInstanceFile.ts";
import { listActiveInstances } from "#tools/typescript/operations/listActiveInstances.ts";
import { partitionInstanceTsconfigs } from "#tools/typescript/operations/partitionInstanceTsconfigs.ts";
import { resolveTscProjectArguments } from "#tools/typescript/operations/resolveTscProjectArguments.ts";
import { describeSkippedInstance } from "#tools/typescript/utils/describeSkippedInstance.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { SkippedInstance } from "#tools/typescript/types/SkippedInstance.ts";

async function listUnconfiguredInstances(
  config: LoadedConfig,
): Promise<readonly SkippedInstance[]> {
  const { placements, instances } = await listActiveInstances(config);

  const unconfigured = await Promise.all(
    instances
      .filter(({ tsconfig }) => !tsconfig)
      .map(async ({ instance }) => {
        const holdsTypescript = (
          instance.files.some((file) => {
            return everyTypescriptExtension.some((extension) => {
              return file.endsWith(extension);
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
      }),
  );

  return unconfigured.flat();
}

function describe(skipped: readonly SkippedInstance[]): string[] {
  return skipped.map(({ instance, reason }) => {
    return describeSkippedInstance(instance, reason);
  });
}

async function listSkippedTsconfigs(config: LoadedConfig): Promise<{
  skipped: readonly string[];
  skippedTests: readonly string[];
}> {
  const [{ checked, skipped }, unconfigured] = await Promise.all([
    partitionInstanceTsconfigs(config),
    listUnconfiguredInstances(config),
  ]);

  const unchecked = [...skipped, ...unconfigured];

  if (checked.length === 0) {
    throw new Error(
      unchecked.length === 0
        ? "No environment is type-checked: none holds a file in its languages"
        : `No environment is type-checked: ${describe(unchecked).join(", ")}`,
    );
  }

  // @debt the tests environment is matched by its literal name, as across the codebase: no constant or registration field marks the environment Vitest runs
  function isTests({ instance }: SkippedInstance): boolean {
    return instance.environment === "tests";
  }

  return {
    skipped: describe(unchecked.filter((entry) => !isTests(entry))),
    skippedTests: describe(unchecked.filter(isTests)),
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
