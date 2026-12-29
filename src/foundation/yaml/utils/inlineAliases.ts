import { isNode, visit, type Document, type Node } from "yaml";

function dropAnchors(node: Node): Node {
  visit(node, (_key, child) => {
    if (isNode(child)) {
      delete child.anchor;
    }
  });

  return node;
}

/**
 * Replaces each alias of an anchored node with an anchorless copy of it, so
 * rewriting or deleting that node leaves no alias unresolved.
 */
export function inlineAliases(
  document: Document,
  sources: ReadonlySet<Node>,
): void {
  visit(document, {
    Alias(_key, alias) {
      const source = alias.resolve(document);

      if (source === undefined || !sources.has(source)) {
        return;
      }

      const copy = source.clone();

      if (!isNode(copy)) {
        throw new Error(`Cannot copy the anchored node of ${alias.source}`);
      }

      return dropAnchors(copy);
    },
  });
}
