// @debt split out of `checkDrafts`, its only consumer, to meet the max-lines lint; `checkDrafts` holds several checks a smaller module each would own
export function findCycles(
  edges: ReadonlyMap<string, readonly string[]>,
): readonly (readonly string[])[] {
  const cycles: string[][] = [];
  const done = new Set<string>();

  function visit(stem: string, path: readonly string[]) {
    const start = path.indexOf(stem);

    if (start !== -1) {
      return void cycles.push([...path.slice(start), stem]);
    }

    if (done.has(stem)) {
      return;
    }

    for (const target of edges.get(stem) ?? []) {
      visit(target, [...path, stem]);
    }

    done.add(stem);
  }

  for (const stem of edges.keys()) {
    visit(stem, []);
  }

  return cycles;
}
