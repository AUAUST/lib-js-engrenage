import { deduplicate, map } from "@auaust/toolkit/array";

import { listAgentNames } from "#tools/metalbrain/operations/listAgentNames.ts";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain/package";
import type { ConfigResolver } from "#project/config";

/**
 * The names `agents.preferred` may hold: those `listAgentNames` gives and those
 * of the runtimes of the metalbrain package the project declares.
 *
 * @throws {Error} The declared package is not installed.
 */
export async function loadAgentNames(
  config: ConfigResolver,
): Promise<readonly string[]> {
  const { root, reporter, filesystem } = config.context;

  const names = await listAgentNames(config);

  if (!(await declaresMetalbrain(root))) {
    return names;
  }

  // @debt loading this source reads `agents.preferred`, which awaits this answer: a name `listAgentNames` lacks, a misspelt one included, never resolves in a project whose metalbrain config takes `preferred` from engrenage
  const { loadHostedSource } = await loadMetalbrain(root, "commands");

  const source = await loadHostedSource(root, { reporter, filesystem });

  const runtimes = (await source?.loadRuntimes()) ?? [];

  return deduplicate([...names, ...map(runtimes, ({ name }) => name)]);
}
