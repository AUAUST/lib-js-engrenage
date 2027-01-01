import { difference, filter, flatMap, map, some } from "@auaust/toolkit/array";

import { listIgnoredOutputs } from "#project/generators";
import { listLocalFiles } from "#tools/git";
import { listLocalFilePatterns } from "#tools/metalbrain";
import { resolveReadStatements } from "#workflows/gate/operations/resolveReadStatements.ts";
import type { LoadedConfig } from "#project/config";
import type { File, Files } from "#types";

/**
 * Names of the only steps reading each of `files` whose resources state them,
 * and none for each one present or tracked that `git.local.files` keeps local,
 * but the generated ones Git ignores, which the checks read; every step reads
 * a file this leaves out.
 *
 * @throws {Error} When git fails, or a resource names an unknown step.
 */
export async function listFileReaders(
  config: LoadedConfig,
  files: Files,
): Promise<ReadonlyMap<File, ReadonlySet<string>>> {
  if (files.length === 0) {
    return new Map();
  }

  const statements = await resolveReadStatements(config);

  const matched = await listLocalFiles(
    await config.resolve("git"),
    config.context.root,
    await listLocalFilePatterns(config),
    files,
  );

  const local = new Set(
    matched.length === 0
      ? []
      : difference(matched, await listIgnoredOutputs(config)),
  );

  const readers = new Map<File, ReadonlySet<string>>();

  for (const file of files) {
    const stated = map(
      filter(statements, ({ matches }) => matches(file)),
      ({ readers: names }) => names,
    );

    if (
      (stated.length === 0 && !local.has(file)) ||
      some(stated, (names) => names === undefined)
    ) {
      continue;
    }

    readers.set(
      file,
      new Set(
        flatMap(stated, (names) => {
          return names ?? [];
        }),
      ),
    );
  }

  return readers;
}
