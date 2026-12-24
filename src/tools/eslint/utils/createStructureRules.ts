import { flatMap, map } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import { isInsideScope } from "#batiment/scopes";
import {
  collectStructureNodes,
  type ResolvedStructure,
} from "#batiment/structure";
import { filesIn } from "#foundation/filesystem";
import { anyFile, pluginName } from "#tools/eslint/constants";
import type { Config } from "#tools/eslint/types";
import type { Directories } from "#types";

/**
 * The config objects of the `rules` namespaces and domains set, outermost first
 * so the innermost wins, leaving out the `placed` directories nested in theirs.
 */
export function createStructureRules(
  structure: ResolvedStructure,
  placed: Directories,
): Config[] {
  return flatMap(values(structure), (environment) => {
    if (environment === undefined) {
      return [];
    }

    const { name, root, dirs } = environment;

    return flatMap(collectStructureNodes(root), (node) => {
      const rules = node.contributed?.rules;

      if (rules === undefined) {
        return [];
      }

      return map(node === root ? dirs : [node.path], (directory): Config => {
        const nested = placed.filter((other) => {
          return other !== directory && isInsideScope(other, directory);
        });

        return {
          name: `${pluginName}/structure/${name}/${directory}`,
          files: [...filesIn(directory, anyFile)],
          ignores: [...filesIn(nested, anyFile)],
          rules: { ...rules },
        };
      });
    });
  });
}
