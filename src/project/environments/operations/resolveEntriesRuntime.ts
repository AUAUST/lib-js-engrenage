import { posix } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { deduplicate, filter, find, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { listEnvironmentRuntimes } from "#project/environments/operations/listEnvironmentRuntimes.ts";
import { resolveDirectoryEnvironment } from "#project/environments/operations/resolveDirectoryEnvironment.ts";
import { resolveSharedEntriesRuntime } from "#project/environments/operations/resolveSharedEntriesRuntime.ts";
import type { Runtime } from "#project/baseline";
import type { ConfigResolver } from "#project/config";
import type { File } from "#types";

/**
 * The single runtime of the environments holding `entries`, the package's entry
 * files relative to its scope, for a build with one target; `undefined` when
 * none of them resolves one. Without any holding an entry, the runtime those
 * that may hold one share.
 *
 * @throws {Error} Those environments resolve several runtimes.
 */
export async function resolveEntriesRuntime(
  config: ConfigResolver,
  entries: readonly File[],
): Promise<Runtime | undefined> {
  const covering = await awaitAll(
    map(entries, (file) => {
      return resolveDirectoryEnvironment(
        config,
        posix.join(config.context.scopeDir, posix.dirname(file)),
      );
    }),
  );

  const names = deduplicate(filter(covering, (name) => name !== undefined));

  if (names.length === 0) {
    return resolveSharedEntriesRuntime(config);
  }

  const [first, ...others] = await listEnvironmentRuntimes(config, names);

  const other = find(others, ({ runtime }) => {
    return !isDeepStrictEqual(runtime, first?.runtime);
  });

  if (first !== undefined && other !== undefined) {
    throw new Error(
      `The environments ${first.name} and ${other.name} hold package entries and run different runtimes, so the build has no single target: tune their execution to one runtime`,
    );
  }

  return first?.runtime;
}
