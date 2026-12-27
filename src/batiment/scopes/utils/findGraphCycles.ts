import {
  flatMap,
  includes,
  map,
  toDeduplicated,
  toSorted,
} from "@auaust/toolkit/array";

function findComponents(
  graph: ReadonlyMap<string, readonly string[]>,
): string[][] {
  const order = new Map<string, number>();
  const reach = new Map<string, number>();
  const stack: string[] = [];
  const components: string[][] = [];

  function lower(node: string, value: number) {
    if (value < (reach.get(node) ?? value)) {
      reach.set(node, value);
    }
  }

  function visit(node: string) {
    const position = order.size;

    order.set(node, position);
    reach.set(node, position);
    stack.push(node);

    for (const next of graph.get(node) ?? []) {
      const nextOrder = order.get(next);

      if (nextOrder === undefined) {
        visit(next);
        lower(node, reach.get(next) ?? position);
      } else if (includes(stack, next)) {
        lower(node, nextOrder);
      }
    }

    if (reach.get(node) !== position) {
      return;
    }

    const component: string[] = [];

    for (let member = stack.pop(); member !== undefined; member = stack.pop()) {
      component.push(member);

      if (member === node) {
        break;
      }
    }

    components.push(component);
  }

  for (const node of graph.keys()) {
    if (!order.has(node)) {
      visit(node);
    }
  }

  return components;
}

function shortestCycle(
  graph: ReadonlyMap<string, readonly string[]>,
  component: ReadonlySet<string>,
  start: string,
): string[] {
  const previous = new Map<string, string>();
  const queue = [start];

  for (let node = queue.shift(); node !== undefined; node = queue.shift()) {
    for (const next of graph.get(node) ?? []) {
      if (!component.has(next)) {
        continue;
      }

      if (next === start) {
        const path = [node];

        for (
          let parent = previous.get(node);
          parent !== undefined;
          parent = previous.get(parent)
        ) {
          path.unshift(parent);
        }

        return [...path, start];
      }

      if (previous.has(next)) {
        continue;
      }

      previous.set(next, node);
      queue.push(next);
    }
  }

  return [start, start];
}

/**
 * The shortest cycle through the first node of each group of nodes reaching each
 * other in `links`, sorted by that node, each starting and ending with it.
 */
export function findGraphCycles(
  links: ReadonlyMap<string, readonly string[]>,
): (readonly string[])[] {
  const graph = new Map(
    map(toSorted(links.keys()), (node) => {
      return [node, toSorted(toDeduplicated(links.get(node) ?? []))] as const;
    }),
  );

  const cycles = flatMap(
    findComponents(graph),
    (component): (readonly string[])[] => {
      const [start] = toSorted(component);

      if (
        start === undefined ||
        (component.length === 1 && includes(graph.get(start), start) !== true)
      ) {
        return [];
      }

      return [shortestCycle(graph, new Set(component), start)];
    },
  );

  return toSorted(cycles, (a, b) => {
    return (a[0] ?? "").localeCompare(b[0] ?? "");
  });
}
