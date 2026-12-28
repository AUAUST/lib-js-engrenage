import { iterable } from "@auaust/toolkit";
import { filter, includes, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { createGlobMatcher } from "#foundation/filesystem";
import { listDependencyFiles } from "#project/generators/operations/listDependencyFiles.ts";
import { listGenerators } from "#project/generators/operations/listGenerators.ts";
import { runGenerators } from "#project/generators/operations/runGenerators.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges, GateResult } from "#project/gate";
import type { ResolvedGenerator } from "#project/generators/types";
import type { Files } from "#types";

async function isStale(
  config: LoadedConfig,
  { inputs, outputs, readsDependencies }: ResolvedGenerator,
  touched: Files,
  dependenciesChanged: boolean,
): Promise<boolean> {
  if (
    (readsDependencies && dependenciesChanged) ||
    some(touched, createGlobMatcher(inputs))
  ) {
    return true;
  }

  const { filesystem } = config.context;

  const matched = await awaitAll(
    iterable.map(outputs, async (output) => {
      const files = await filesystem.glob(output);

      return files.length > 0;
    }),
  );

  return includes(matched, false);
}

// @debt a generator reruns only when the change set touches its inputs, so an output an earlier run left from other inputs stays stale while the tree holds no change to them; freshness keyed on its inputs' contents would not depend on the change set
// @debt a checkout `engrenage link` links changes a dependency without changing a file of the change set, so it reruns no generator reading it
/**
 * Runs, in declaration order, each generator whose inputs match a changed or
 * removed file, which reads dependencies when a file recording them changed, or
 * one of whose outputs matches no file.
 */
export async function regenerateChanged(
  config: LoadedConfig,
  { files, removed }: GateChanges,
): Promise<GateResult> {
  const generators = await listGenerators(config);

  const touched = [...files, ...removed];

  const dependencyFiles = await listDependencyFiles(config);

  const dependenciesChanged = some(dependencyFiles, (file) => {
    return includes(touched, file);
  });

  const stale = await awaitAll(
    iterable.map(generators, (generator) => {
      return isStale(config, generator, touched, dependenciesChanged);
    }),
  );

  return runGenerators(
    config.context.root,
    filter(generators, (_generator, index) => stale[index]),
  );
}
