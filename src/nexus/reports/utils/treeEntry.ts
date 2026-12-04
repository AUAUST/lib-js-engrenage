import type { TreeEntry } from "#nexus/reports/types/TreeEntry.ts";
import type { TreeNode } from "#nexus/reports/types/TreeNode.ts";

/**
 * A tree entry of `nodes`.
 *
 * @pure
 */
export function treeEntry(
  nodes: readonly TreeNode[],
  {
    compact = false,
  }: {
    /**
     * Whether the tree trades nesting marks for density.
     */
    compact?: boolean;
  } = {},
): TreeEntry {
  return {
    kind: "tree",
    nodes,
    compact,
  };
}
