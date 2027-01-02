import { loadConfig } from "@auaust/engrenage/extensions";
import { map } from "@auaust/toolkit/array";

import { createStructureProject } from "#tests/helpers/createStructureProject.ts";
import { flattenStructure } from "#tests/helpers/flattenStructure.ts";

export async function describeStructure(
  options: string,
  extra: Record<string, string> = {},
) {
  const config = await loadConfig(createStructureProject(options, extra).root);

  const { src } = await config.resolve("structure");

  const structure = src!;

  const nodes = new Map(
    map(flattenStructure(structure.root), (node) => {
      return [node.path, node] as const;
    }),
  );

  return {
    structure,
    nodes,
  };
}
