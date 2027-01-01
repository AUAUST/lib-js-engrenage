import { difference, filter, map, some } from "@auaust/toolkit/array";

import { listIgnoredOutputs } from "#project/generators";
import { listLocalFiles } from "#tools/git";
import { listLocalFilePatterns } from "#tools/metalbrain";
import { listUnstatedReads } from "#workflows/gate/operations/listUnstatedReads.ts";
import { resolveReadStatements } from "#workflows/gate/operations/resolveReadStatements.ts";
import { listStatedReaders } from "#workflows/gate/utils/listStatedReaders.ts";
import type { LoadedConfig } from "#project/config";
import type { File, Files } from "#types";

/**
 * Names of the only steps reading each of `files` whose resources state them,
 * and none for each one present or tracked that `git.local.files` keeps local,
 * but the generated ones Git ignores, which the checks read; every step reads a
 * file this leaves out, one an unstated step takes included.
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

  const stated = listStatedReaders(statements, files);

  const unstated = await listUnstatedReads(config, stated);

  const conflicting = new Set(map(unstated, ({ file }) => file));

  const matched = await listLocalFiles(
    await config.resolve("git"),
    config.context.root,
    await listLocalFilePatterns(config),
    files,
  );

  const local = matched.length === 0
    ? []
    : difference(matched, await listIgnoredOutputs(config));

  const unread = filter(local, (file) => {
    return !some(statements, ({ matches }) => matches(file));
  });

  return new Map([
    ...filter([...stated], ([file]) => !conflicting.has(file)),
    ...map(unread, (file) => {
      return [file, new Set<string>()] as const;
    }),
  ]);
}
