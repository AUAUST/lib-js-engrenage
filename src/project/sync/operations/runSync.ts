import {
  filter,
  find,
  findLastIndex,
  includes,
  join,
  map,
} from "@auaust/toolkit/array";

import { loadLazy } from "#foundation/modules";
import { assertStateMoved } from "#project/sync/operations/assertStateMoved.ts";
import { formatChanges } from "#project/sync/operations/formatChanges.ts";
import type { LoadedConfig } from "#project/config";
import type { SyncFailure, SyncTargetFlags } from "#project/sync/types";

export async function runSync(
  config: LoadedConfig,
  {
    names,
    flags = {},
  }: {
    names?: readonly string[];
    flags?: SyncTargetFlags;
  } = {},
): Promise<readonly SyncFailure[]> {
  await assertStateMoved(config);

  const { registry } = config.context;

  const contributions = await registry.contributions("sync.targets", config);

  const active = map(contributions, ({ entry }) => entry.name);

  const unknown = find(names, (name) => !includes(active, name));

  if (unknown !== undefined) {
    throw new Error(
      `Unknown sync target "${unknown}"; active targets: ${join(active, ", ")}`,
    );
  }

  const selected = filter(contributions, ({ entry }) => {
    return (
      names === undefined ||
      includes(names, entry.name) ||
      entry.stage === "fill"
    );
  });

  const lastGenerator = findLastIndex(selected, ({ entry }) => {
    return entry.stage === "generate";
  });

  const targets: string[] = [];

  const failures: SyncFailure[] = [];

  for (const [index, { entry }] of selected.entries()) {
    const run = await loadLazy(entry);

    const settings = flags[entry.name] ?? {};

    if (entry.stage === "check") {
      try {
        await run(config, settings);
      } catch (error) {
        failures.push({
          target: entry.name,
          error,
        });
      }
    } else {
      await run(config, settings);
    }

    targets.push(entry.name);

    if (index === lastGenerator) {
      config.forget();
    }
  }

  await formatChanges(config);

  await registry.emit(
    "sync.done",
    {
      config,
      targets,
    },
    config,
  );

  return failures;
}
