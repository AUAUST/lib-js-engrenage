import { filter, flatMap, map } from "@auaust/toolkit/array";
import { entries, getOwn } from "@auaust/toolkit/object";
import type { OptionPath } from "@auaust/nexus/options";

import type { DeclaredStructure } from "#batiment/structure/types";
import type { Directory } from "#types";

export function listDeclaredOptionPaths({
  declared,
  optionPaths,
}: {
  declared: DeclaredStructure;
  optionPaths: Readonly<Record<Directory, OptionPath>>;
}): OptionPath[] {
  const nodes = [...entries(declared.namespaces), ...entries(declared.domains)];

  return flatMap(nodes, ([path, node]) => {
    const option = getOwn(optionPaths, path);

    if (option === undefined) {
      return [];
    }

    const { contributed, ...own } = node;

    const fields = map(
      filter(entries({ ...own, ...contributed }), ([, value]) => {
        return value !== undefined;
      }),
      ([field]): OptionPath => {
        return [...option, field];
      },
    );

    return [option, ...fields];
  });
}
