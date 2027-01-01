import { filter, map } from "@auaust/toolkit/array";

import { createGlobMatcher, isExcluded } from "#foundation/filesystem";
import { listLintSkippedGlobs } from "#tools/eslint/operations/listLintSkippedGlobs.ts";
import type { LoadedConfig } from "#project/config";
import type { GateSelection } from "#project/gate";
import type { Files } from "#types";

// @debt a file of a type no ESLint config covers counts as linted unless its resource states `linted: false`, since only loading ESLint's config tells the types
/**
 * Those of `files` no ESLint ignore leaves out.
 */
export async function selectLintedFiles(
  config: LoadedConfig,
  files: Files,
): Promise<readonly GateSelection[]> {
  const isSkipped = createGlobMatcher(await listLintSkippedGlobs(config));

  return map(
    filter(files, (file) => !isExcluded(file, isSkipped)),
    (file) => {
      return { file, reader: "linting" };
    },
  );
}
