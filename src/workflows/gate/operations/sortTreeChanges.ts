import { difference, filter, map } from "@auaust/toolkit/array";

import {
  isWithin,
  relativeWithin,
  resolveWithin,
} from "#foundation/filesystem";
import { listTreeChanges } from "#tools/git";
import { listFileReaders } from "#workflows/gate/operations/listFileReaders.ts";
import type { LoadedConfig } from "#project/config";
import type { Files } from "#types";

/**
 * The files differing anywhere in the repository between the trees `before` and
 * `after`: those `stated` as read by given steps only, or none, relative to the
 * project, and the `others`, relative to the repository; `undefined` when git
 * no longer holds `before`.
 *
 * @throws {Error} When git fails, or a resource names an unknown step.
 */
export async function sortTreeChanges(
  config: LoadedConfig,
  before: string,
  after: string,
): Promise<{ stated: Files; others: Files } | undefined> {
  const { root } = config.context;

  const git = await config.resolve("git");

  const changed = await listTreeChanges(git.root, before, after);

  if (changed === undefined) {
    return;
  }

  const held = filter(changed, (file) => {
    return isWithin(root, resolveWithin(git.root, file));
  });

  const readers = await listFileReaders(
    config,
    map(held, (file) => relativeWithin(root, resolveWithin(git.root, file))),
  );

  const stated = [...readers.keys()];

  return {
    stated,
    others: difference(
      changed,
      map(stated, (file) => {
        return relativeWithin(git.root, resolveWithin(root, file));
      }),
    ),
  };
}
