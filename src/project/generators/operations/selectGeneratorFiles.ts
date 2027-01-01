import { filter, flatMap, map } from "@auaust/toolkit/array";

import { createGlobMatcher } from "#foundation/filesystem";
import { listDependencyFiles } from "#project/generators/operations/listDependencyFiles.ts";
import { listGenerators } from "#project/generators/operations/listGenerators.ts";
import type { LoadedConfig } from "#project/config";
import type { GateSelection } from "#project/gate";
import type { Files } from "#types";

/**
 * Those of `files` each generator reads, the files recording dependencies
 * included, or writes.
 */
export async function selectGeneratorFiles(
  config: LoadedConfig,
  files: Files,
): Promise<readonly GateSelection[]> {
  const generators = await listGenerators(config);

  const dependencyFiles = await listDependencyFiles(config);

  return flatMap(generators, ({ name, inputs, outputs, readsDependencies }) => {
    const isTaken = createGlobMatcher([
      ...inputs,
      ...outputs,
      ...(readsDependencies ? dependencyFiles : []),
    ]);

    return map(filter(files, isTaken), (file) => {
      return { file, reader: `generator "${name}"` };
    });
  });
}
