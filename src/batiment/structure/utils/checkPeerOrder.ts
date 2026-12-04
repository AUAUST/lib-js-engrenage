import type { BoundaryCause } from "#batiment/structure/types/BoundaryCause.ts";
import type { LineageMember } from "#batiment/structure/types/LineageMember.ts";

/**
 * Why `from` may not import its sibling `to` under their parent `container`:
 * a higher layer, or the same layer when `container` isolates its children;
 * `undefined` when it may.
 */
export function checkPeerOrder(
  container: LineageMember,
  from: LineageMember,
  to: LineageMember,
): Extract<BoundaryCause, "higherLayer" | "isolatedPeer"> | undefined {
  if (container.layers !== undefined) {
    if (
      from.layer === undefined ||
      to.layer === undefined ||
      to.layer > from.layer
    ) {
      return "higherLayer";
    }

    if (to.layer < from.layer) {
      return;
    }
  }

  return container.isolated ? "isolatedPeer" : undefined;
}
