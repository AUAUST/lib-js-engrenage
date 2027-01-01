import { difference, filter, map } from "@auaust/toolkit/array";

import {
  isWithin,
  relativeWithin,
  resolveWithin,
} from "#foundation/filesystem";
import { listTreeChanges } from "#tools/git";
import { listAgentFiles } from "#workflows/gate/operations/listAgentFiles.ts";
import type { LoadedConfig } from "#project/config";
import type { Files } from "#types";

/**
 * The files differing anywhere in the repository between the trees `before`
 * and `after`: those `listAgentFiles` lists, relative to the project,
 * and the `others`, relative to the repository; `undefined` when git no
 * longer holds `before`.
 *
 * @throws {Error} When git fails.
 */
export async function sortTreeChanges(
  config: LoadedConfig,
  before: string,
  after: string,
): Promise<{ agent: Files; others: Files } | undefined> {
  const { root } = config.context;

  const git = await config.resolve("git");

  const changed = await listTreeChanges(git.root, before, after);

  if (changed === undefined) {
    return;
  }

  const held = filter(changed, (file) => {
    return isWithin(root, resolveWithin(git.root, file));
  });

  const agent = await listAgentFiles(
    config,
    map(held, (file) => relativeWithin(root, resolveWithin(git.root, file))),
  );

  return {
    agent,
    others: difference(
      changed,
      map(agent, (file) => {
        return relativeWithin(git.root, resolveWithin(root, file));
      }),
    ),
  };
}
