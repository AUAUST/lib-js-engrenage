import { filter, flat, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { createGlobMatcher, isWithin } from "#foundation/filesystem";
import { relativeToScope, type LoadedConfig } from "#project/config";
import { listScopeTestGlobs } from "#tools/vitest/operations/listScopeTestGlobs.ts";
import { listTestedWorkspaces } from "#tools/vitest/operations/listTestedWorkspaces.ts";
import type { GateSelection } from "#project/gate";
import type { Directory, File, Files } from "#types";

async function createScopeMatchers(
  config: LoadedConfig,
  excludedDirs: readonly Directory[],
): Promise<readonly ((file: File) => boolean)[]> {
  const { context } = config;

  const runs = await awaitAll(
    map([false, true], (testsBuild) => {
      return listScopeTestGlobs(config, testsBuild, excludedDirs);
    }),
  );

  return map(runs, ({ include, exclude }): ((file: File) => boolean) => {
    const isIncluded = createGlobMatcher(include);

    const isLeftOut = createGlobMatcher(exclude);

    return (file) => {
      const path = relativeToScope(context, file);

      return isWithin(".", path) && isIncluded(path) && !isLeftOut(path);
    };
  });
}

// @debt test files only the project's own Vitest config adds are missed, since only loading Vitest tells them
/**
 * Those of `files` engrenage's Vitest config runs as tests of the sources or of
 * the build output, in the root scope or a workspace.
 */
export async function selectTestFiles(
  config: LoadedConfig,
  files: Files,
): Promise<readonly GateSelection[]> {
  const workspaces = await listTestedWorkspaces(config);

  const matchers = flat(
    await awaitAll([
      createScopeMatchers(
        config,
        map(workspaces, ({ dir }) => dir),
      ),
      ...map(
        filter(workspaces, ({ active }) => active),
        (workspace) => createScopeMatchers(workspace.config, []),
      ),
    ]),
  );

  return map(
    filter(files, (file) => some(matchers, (isTestFile) => isTestFile(file))),
    (file) => {
      return { file, reader: "tests" };
    },
  );
}
