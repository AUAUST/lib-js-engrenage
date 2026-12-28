import { listProjectChecks } from "#workflows/gate/operations/listProjectChecks.ts";
import type { LoadedConfig } from "#project/config";
import type { ChangeMode } from "#tools/git";
import type { GateStep } from "#workflows/gate/apis";

/**
 * The whole-project checks a run in `mode` adds for `audience`, as
 * `GateStepEntry.checkedAtDelivery` states: none but in `worktree` mode.
 */
export async function listDeliveryChecks(
  config: LoadedConfig,
  mode: ChangeMode,
  audience: GateStep["audience"],
): Promise<GateStep[]> {
  if (mode !== "worktree") {
    return [];
  }

  return listProjectChecks(config, (entry) => {
    return (
      entry.checkedAtDelivery === true &&
      (audience === "agents" || entry.audience === audience)
    );
  });
}
