import {
  applyEdits,
  createScanner,
  findNodeAtLocation,
  parseTree,
  type JSONPath,
  type Node,
} from "jsonc-parser";

function findComma(content: string, { offset, length }: Node) {
  const scanner = createScanner(content, true);

  scanner.setPosition(offset + length);

  scanner.scan();

  const start = scanner.getTokenOffset();

  return content[start] === ","
    ? {
        offset: start,
        length: scanner.getTokenLength(),
        content: "",
      }
    : undefined;
}

/**
 * `content` without the item at `index` of the array at `location` and the comma
 * separating it, comments kept; `undefined` when no array holds it.
 */
export function removeArrayItem(
  content: string,
  location: JSONPath,
  index: number,
): string | undefined {
  const tree = parseTree(content);

  if (tree === undefined) {
    throw new Error("Missing JSON value");
  }

  const array = findNodeAtLocation(tree, location);
  const items = array?.type === "array" ? array.children : undefined;
  const item = items?.[index];

  if (item === undefined) {
    return;
  }

  const removal = {
    offset: item.offset,
    length: item.length,
    content: "",
  };

  const following = findComma(content, item);

  if (following !== undefined) {
    return applyEdits(content, [removal, following]);
  }

  const previous = items?.[index - 1];

  if (previous === undefined) {
    return applyEdits(content, [removal]);
  }

  const preceding = findComma(content, previous);

  if (preceding === undefined) {
    throw new Error("Missing array separator");
  }

  return applyEdits(content, [removal, preceding]);
}
