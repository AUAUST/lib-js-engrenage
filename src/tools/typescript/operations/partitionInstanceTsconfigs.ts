import { listInstanceTsconfigs } from "#tools/typescript/operations/listInstanceTsconfigs.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { SkippedInstance } from "#tools/typescript/types/SkippedInstance.ts";
import type { File } from "#types/File.ts";

/**
 * Splits the instance tsconfigs into the ones the base tsconfig references, which
 * `engrenage typecheck` checks, and each instance it skips, with why.
 */
export async function partitionInstanceTsconfigs(
  config: ConfigResolver,
): Promise<{
  checked: readonly File[];
  skipped: readonly SkippedInstance[];
}> {
  const checked: File[] = [];
  const skipped: SkippedInstance[] = [];

  for (const { instance, tsconfig, file } of await listInstanceTsconfigs(
    config,
  )) {
    if (tsconfig.check && file !== undefined) {
      checked.push(file);

      continue;
    }

    skipped.push({
      instance,
      reason: file === undefined ? "tsconfig disabled" : "check: false",
    });
  }

  return {
    checked,
    skipped,
  };
}
