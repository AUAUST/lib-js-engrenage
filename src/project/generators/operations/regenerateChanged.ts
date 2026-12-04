import { iterable } from "@auaust/toolkit";

import { createGlobMatcher } from "#foundation/filesystem/index.ts";
import { listGenerators } from "#project/generators/operations/listGenerators.ts";
import { runGenerators } from "#project/generators/operations/runGenerators.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { GateChanges, GateResult } from "#project/gate/index.ts";
import type { ResolvedGenerator } from "#project/generators/types/ResolvedGenerator.ts";
import type { Files } from "#types/Files.ts";

async function isStale(
  config: LoadedConfig,
  { inputs, outputs }: ResolvedGenerator,
  touched: Files,
): Promise<boolean> {
  if (touched.some(createGlobMatcher(inputs))) {
    return true;
  }

  const { filesystem } = config.context;

  const matched = await Promise.all(
    iterable.map(outputs, async (output) => {
      const files = await filesystem.glob(output);

      return files.length > 0;
    }),
  );

  return matched.includes(false);
}

// @debt a generator reruns only when the change set touches its inputs, so an output an earlier run left from other inputs stays stale while the tree holds no change to them; freshness keyed on its inputs' contents would not depend on the change set
// @debt inputs reach only the scope's own files, so a generator reading a dependency cannot declare the lockfile or a linked checkout that changes it
/**
 * Runs, in declaration order, each generator whose inputs match a changed or
 * removed file, or one of whose outputs matches no file.
 */
export async function regenerateChanged(
  config: LoadedConfig,
  { files, removed }: GateChanges,
): Promise<GateResult> {
  const generators = await listGenerators(config);

  const touched = [...files, ...removed];

  const stale = await Promise.all(
    iterable.map(generators, (generator) => {
      return isStale(config, generator, touched);
    }),
  );

  return runGenerators(
    config.context.root,
    generators.filter((_generator, index) => stale[index]),
  );
}
