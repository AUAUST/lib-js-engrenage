import { flatMap, toDeduplicated } from "@auaust/toolkit/array";

import type { ImportReader } from "#batiment/structure/ports";
import type { ImportCycle, ImportLinks } from "#batiment/structure/types";

function findComponents(graph: ImportLinks): string[][] {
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
      } else if (stack.includes(next)) {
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
  graph: ImportLinks,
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
 * The shortest cycle through the first file of each group of files importing
 * each other among the imports `readImports` returns, sorted by that file.
 */
export async function findImportCycles(
  readImports: ImportReader,
): Promise<ImportCycle[]> {
  const links = await readImports();

  const graph: ImportLinks = new Map(
    [...links.keys()].sort().map((file) => {
      return [file, toDeduplicated(links.get(file) ?? []).sort()];
    }),
  );

  const cycles = flatMap(findComponents(graph), (component): ImportCycle[] => {
    const [start] = [...component].sort();

    if (
      start === undefined ||
      (component.length === 1 && graph.get(start)?.includes(start) !== true)
    ) {
      return [];
    }

    return [shortestCycle(graph, new Set(component), start)];
  });

  return cycles.sort((a, b) => {
    return (a[0] ?? "").localeCompare(b[0] ?? "");
  });
}
