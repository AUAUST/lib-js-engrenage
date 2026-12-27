import { isDeepStrictEqual } from "node:util";

import { find } from "@auaust/toolkit/array";

import { listEntriesRuntimes } from "#project/environments/operations/listEntriesRuntimes.ts";
import type { Runtime } from "#project/baseline";
import type { ConfigResolver } from "#project/config";

/**
 * The single runtime of the environments on the package entries, for a build
 * with one target; `undefined` when none resolves one.
 *
 * @throws {Error} Those environments resolve several runtimes.
 */
export async function resolveEntriesRuntime(
  config: ConfigResolver,
): Promise<Runtime | undefined> {
  const [first, ...others] = await listEntriesRuntimes(config);

  const other = find(others, ({ runtime }) => {
    return !isDeepStrictEqual(runtime, first?.runtime);
  });

  if (first !== undefined && other !== undefined) {
    throw new Error(
      `The environments ${first.name} and ${other.name} on the package entries run different runtimes, so the build has no single target: tune their execution to one runtime`,
    );
  }

  return first?.runtime;
}
