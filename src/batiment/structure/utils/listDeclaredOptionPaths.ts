import { entries, getOwn } from "@auaust/toolkit/object";

import type { DeclaredStructure } from "#batiment/structure/types";
import type { OptionPath } from "#foundation/options";
import type { Directory } from "#types";

export function listDeclaredOptionPaths({
  declared,
  optionPaths,
}: {
  declared: DeclaredStructure;
  optionPaths: Readonly<Record<Directory, OptionPath>>;
}): OptionPath[] {
  const nodes = [...entries(declared.namespaces), ...entries(declared.domains)];

  return nodes.flatMap(([path, node]) => {
    const option = getOwn(optionPaths, path);

    if (option === undefined) {
      return [];
    }

    const { contributed = {}, ...own } = {
      contributed: undefined,
      ...node,
    };

    const fields = entries({ ...own, ...contributed })
      .filter(([, value]) => value !== undefined)
      .map(([field]): OptionPath => {
        return [...option, field];
      });

    return [option, ...fields];
  });
}
