import { filter, map } from "@auaust/toolkit/array";

import { loadLazy } from "#foundation/modules";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";
import type { UnstatedRead } from "#workflows/gate/types";

/**
 * The files of `stated`, each with the only steps it is stated as read by, that
 * another active step takes; a step without `selects` takes none.
 */
export async function listUnstatedReads(
  config: LoadedConfig,
  stated: ReadonlyMap<File, ReadonlySet<string>>,
): Promise<readonly UnstatedRead[]> {
  if (stated.size === 0) {
    return [];
  }

  const contributions = await config.context.registry.contributions(
    "gate.steps",
    config,
  );

  const reads: UnstatedRead[] = [];

  for (const {
    entry: { name: step, selects },
  } of contributions) {
    const left = map(
      filter([...stated], ([, readers]) => !readers.has(step)),
      ([file]) => file,
    );

    if (selects === undefined || left.length === 0) {
      continue;
    }

    const select = await loadLazy(selects);

    reads.push(
      ...map(await select(config, left), (selection) => {
        return { ...selection, step };
      }),
    );
  }

  return reads;
}
