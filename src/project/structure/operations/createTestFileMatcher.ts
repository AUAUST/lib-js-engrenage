import { flatMap } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import { createGlobMatcher } from "#foundation/filesystem";
import { resolveTestPatterns } from "#project/structure/operations/resolveTestPatterns.ts";
import type { ConfigResolver } from "#project/config";
import type { File } from "#types";

/**
 * Matches the test files of every variant the project's namespace kinds declare,
 * which no role holds.
 */
export async function createTestFileMatcher(
  config: ConfigResolver,
): Promise<(file: File) => boolean> {
  const patterns = await resolveTestPatterns(config);

  return createGlobMatcher(
    flatMap(values(patterns), (globs) => {
      return globs ?? [];
    }),
  );
}
