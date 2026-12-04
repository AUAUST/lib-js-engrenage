import type { ChangeMode } from "#tools/git/index.ts";
import type { GateStamp } from "#workflows/gate/types/GateStamp.ts";
import type { TreeIdentity } from "#workflows/gate/types/TreeIdentity.ts";

/**
 * Whether a run in `mode` on `identity` may reuse `stamp`: a worktree run needs
 * a worktree stamp; a staged run takes either, matching its staged content.
 */
export function isReusableStamp(
  { mode: stamped, identity: passed }: GateStamp,
  mode: ChangeMode,
  identity: TreeIdentity,
): boolean {
  if (passed.head !== identity.head) {
    return false;
  }

  if (mode === "worktree") {
    return stamped === "worktree" && passed.checked === identity.checked;
  }

  return (
    passed.committable === identity.committable &&
    (stamped === "worktree" || passed.checked === identity.checked)
  );
}
