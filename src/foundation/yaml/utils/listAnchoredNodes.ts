import { isNode, visit, type Node } from "yaml";

/**
 * The nodes of `node`, itself included, that carry an anchor.
 */
export function listAnchoredNodes(node: unknown): Set<Node> {
  const anchored = new Set<Node>();

  if (isNode(node)) {
    visit(node, (_key, child) => {
      if (isNode(child) && child.anchor != null) {
        anchored.add(child);
      }
    });
  }

  return anchored;
}
