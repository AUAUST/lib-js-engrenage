import { filter, flat, join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { unique } from "@auaust/toolkit/iterable";
import { getOrSet } from "@auaust/toolkit/maplike";

import { createGlobMatcher } from "#foundation/filesystem";
import { listLocatedFiles, type LoadedConfig } from "#project/config";
import { listUnstatedReads } from "#workflows/gate/operations/listUnstatedReads.ts";
import { resolveReadStatements } from "#workflows/gate/operations/resolveReadStatements.ts";
import { listStatedReaders } from "#workflows/gate/utils/listStatedReaders.ts";
import type { File } from "#types";
import type { GateEntry } from "#workflows/gate/types";

/**
 * Reports, for every present file whose resources state the only steps
 * reading it, the other steps taking it, leaving out files Git ignores, which
 * no gate run selects.
 *
 * @throws {Error} A resource names an unknown step.
 */
export async function checkReadStatements(
  config: LoadedConfig,
): Promise<readonly GateEntry[]> {
  const statements = await resolveReadStatements(config);

  if (statements.length === 0) {
    return [];
  }

  const located = await awaitAll(
    map(statements, ({ resource: { location } }) => {
      return listLocatedFiles(config, location);
    }),
  );

  const { ignored } = await config.resolve("git");

  const isIgnored = createGlobMatcher(await ignored);

  const files = filter([...unique(flat(located))], (file) => !isIgnored(file));

  const reads = await listUnstatedReads(
    config,
    listStatedReaders(statements, files),
  );

  const groups = new Map<string, File[]>();

  for (const { file, step, reader } of reads) {
    const owners = map(
      filter(statements, ({ matches }) => matches(file)),
      ({ resource: { name, owner } }) => `"${name}" of ${owner}`,
    );

    getOrSet(
      groups,
      `${step} (${reader}) takes these files of ${join(owners, " and ")}`,
      () => [],
    ).push(file);
  }

  if (groups.size === 0) {
    return [];
  }

  const listed = map([...groups], ([taken, taking]) => {
    return `${taken}:\n${join(taking, "\n")}`;
  });

  return [
    {
      step: "read statements",
      output: `Steps take files whose resources' \`readBy\` leaves them out, so a change to those files would skip them; commit and worktree gates run every step on them until each step is named or leaves them out:\n${join(listed, "\n")}`,
    },
  ];
}
