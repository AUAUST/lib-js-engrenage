import { filter, flatMap, map, some } from "@auaust/toolkit/array";

import { createGlobMatcher } from "#foundation/filesystem";
import { listGenerators } from "#project/generators";
import { createIgnoreMatcher } from "#tools/git";
import { listLocalFilePatterns } from "#tools/metalbrain";
import { listUnstatedReads } from "#workflows/gate/operations/listUnstatedReads.ts";
import { resolveReadStatements } from "#workflows/gate/operations/resolveReadStatements.ts";
import { listStatedReaders } from "#workflows/gate/utils/listStatedReaders.ts";
import type { LoadedConfig } from "#project/config";
import type { File, Files } from "#types";

/**
 * Names of the only steps reading each of `files` whose resources state them,
 * and none for each one, existing or not, that `git.local.files` keeps local,
 * but the generated ones, which the checks read; every step reads a file this
 * leaves out, one an unstated step takes included.
 *
 * @throws {Error} A resource names an unknown step.
 */
export async function listFileReaders(
  config: LoadedConfig,
  files: Files,
): Promise<ReadonlyMap<File, ReadonlySet<string>>> {
  if (files.length === 0) {
    return new Map();
  }

  const statements = await resolveReadStatements(config);

  const stated = listStatedReaders(statements, files);

  const unstated = await listUnstatedReads(config, stated);

  const conflicting = new Set(map(unstated, ({ file }) => file));

  const isLocal = createIgnoreMatcher(await listLocalFilePatterns(config), {
    filesOnly: true,
  });

  const isGenerated = createGlobMatcher(
    flatMap(await listGenerators(config), ({ outputs }) => outputs),
  );

  const unread = filter(files, (file) => {
    return (
      isLocal(file) &&
      !isGenerated(file) &&
      !some(statements, ({ matches }) => matches(file))
    );
  });

  return new Map([
    ...filter([...stated], ([file]) => !conflicting.has(file)),
    ...map(unread, (file) => {
      return [file, new Set<string>()] as const;
    }),
  ]);
}
