import { awaitAll } from "@auaust/toolkit/async";
import { flatMap } from "@auaust/toolkit/iterable";

import { listLocationGlobs, type LoadedConfig } from "#project/config";
import type { Globs } from "#types";

/**
 * The globs of the files engrenage's ESLint config ignores beside the ones Git
 * ignores: uncommitted and unlinted resources, generated files and fixtures.
 */
export async function listLintIgnoredGlobs(
  config: LoadedConfig,
): Promise<Globs> {
  const [
    resources,
    files,
  ] = await awaitAll([config.resolve("resources"), config.resolve("files")]);

  return [
    ...flatMap(resources.list({ committed: false }), ({ location }) => {
      return listLocationGlobs(location);
    }),
    ...flatMap(resources.list({ linted: false }), ({ location }) => {
      return listLocationGlobs(location);
    }),
    ...files.generated,
    ...files.fixtures,
  ];
}
