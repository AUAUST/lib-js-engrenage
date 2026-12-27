import { filter, flatMap, sort } from "@auaust/toolkit/array";

import { createGlobMatcher } from "#foundation/filesystem";
import { listGenerators } from "#project/generators/operations/listGenerators.ts";
import type { LoadedConfig } from "#project/config";
import type { Files } from "#types";

/**
 * The existing files the project's generators write that Git ignores, which
 * no Git tree holds.
 */
export async function listIgnoredOutputs(config: LoadedConfig): Promise<Files> {
  const generators = await listGenerators(config);

  const outputs = flatMap(generators, ({ outputs }) => outputs);

  if (outputs.length === 0) {
    return [];
  }

  const { filesystem } = config.context;

  const git = await config.resolve("git");

  const isIgnored = createGlobMatcher(await git.ignored);

  const files = await filesystem.glob(outputs);

  return sort(filter([...files], (file) => isIgnored(file)));
}
