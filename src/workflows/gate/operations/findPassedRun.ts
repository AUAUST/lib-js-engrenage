import { findLast } from "@auaust/toolkit/array";

import { listPendingChanges } from "#workflows/gate/operations/listPendingChanges.ts";
import { readTreeIdentity } from "#workflows/gate/operations/readTreeIdentity.ts";
import { isReusableStamp } from "#workflows/gate/utils/isReusableStamp.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges } from "#project/gate";
import type { ChangeMode } from "#tools/git";
import type { GateStamp, PendingChanges } from "#workflows/gate/types";

/**
 * What the passing runs in `stamps` spare a run in `mode` on the current tree:
 * all of it, `reusable` holding the warnings to report again, or all but the
 * `pending` part of `changes`.
 *
 * @throws {Error} When git fails.
 */
export async function findPassedRun(
  config: LoadedConfig,
  mode: ChangeMode,
  stamps: readonly GateStamp[],
  changes: GateChanges,
): Promise<{
  reusable?: Pick<GateStamp, "warnings">;
  pending?: PendingChanges;
}> {
  const identity = await readTreeIdentity(config, mode);

  const reusable = findLast(stamps, (stamp) => {
    return isReusableStamp(stamp, mode, identity);
  });

  if (reusable !== undefined) {
    return { reusable };
  }

  const pending = await listPendingChanges(
    config,
    mode,
    stamps,
    identity,
    changes,
  );

  if (pending === undefined) {
    return {};
  }

  return pending.files.length + pending.removed.length === 0
    ? { reusable: pending }
    : { pending };
}
