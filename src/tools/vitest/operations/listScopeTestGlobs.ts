import { map } from "@auaust/toolkit/array";
import { unique } from "@auaust/toolkit/iterable";

import { filesIn } from "#foundation/filesystem";
import { relativeToScope, type LoadedConfig } from "#project/config";
import { composeTestsPatterns } from "#project/environments";
import { vitestTestExtension } from "#tools/vitest/constants";
import type { Directory, Globs } from "#types";

/**
 * The globs, relative to the scope's root, of the test files Vitest runs in one
 * scope, of the build output with `testsBuild`, and of those it leaves out beside
 * its own defaults: ignored files, fixtures and `excludedDirs`.
 */
export async function listScopeTestGlobs(
  config: LoadedConfig,
  testsBuild: boolean,
  excludedDirs: readonly Directory[],
): Promise<{ include: Globs; exclude: Globs }> {
  const tests = await config.resolve("tests");

  const option = await config.resolve("tests.options");

  const git = await config.resolve("git");

  const vitestPatterns = composeTestsPatterns(option, vitestTestExtension);

  const testDirs = map(tests.dirs, (dir) => {
    return relativeToScope(config.context, dir);
  });

  return {
    include: [
      ...unique([
        ...tests.patterns.plain,
        ...(testsBuild ? tests.patterns.dist : tests.patterns.source),
        ...vitestPatterns.plain,
        ...(testsBuild ? vitestPatterns.dist : vitestPatterns.source),
      ]),
    ],
    exclude: [
      ...(await git.ignored),
      ...filesIn(testDirs, tests.fixtures),
      ...filesIn(excludedDirs, "**"),
    ],
  };
}
