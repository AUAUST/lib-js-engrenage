import { filter, flatMap, map } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import { isInsideScope, type Scope } from "#batiment/scopes";
import {
  collectStructureNodes,
  type ResolvedStructure,
} from "#batiment/structure";
import { filesIn } from "#foundation/filesystem";
import { anyFile, pluginName } from "#tools/eslint/constants";
import type { Config, StructureRules } from "#tools/eslint/types";
import type { Directories } from "#types";

/**
 * The config objects of the `rules` namespaces and domains set, outermost first
 * so the innermost wins, leaving out the directories of the scope's other
 * `namespaces` nested in theirs.
 */
export function createStructureRules(
  structure: ResolvedStructure,
  namespaces: Scope["namespaces"],
): Config[] {
  const placed = flatMap(namespaces, ({ dirs }) => dirs);

  function apply(
    name: string,
    directories: Directories,
    rules: StructureRules | undefined,
  ): Config[] {
    if (rules === undefined) {
      return [];
    }

    return map(directories, (directory): Config => {
      const nested = filter(placed, (other) => {
        return other !== directory && isInsideScope(other, directory);
      });

      return {
        name: `${pluginName}/structure/${name}/${directory}`,
        files: [...filesIn(directory, anyFile)],
        ignores: [...filesIn(nested, anyFile)],
        rules: { ...rules },
      };
    });
  }

  const unstructured = flatMap(namespaces, ({ name, dirs, contributed }) => {
    return apply(name, dirs, contributed?.rules);
  });

  const structured = flatMap(values(structure), (environment) => {
    if (environment === undefined) {
      return [];
    }

    const { name, root, dirs } = environment;

    return flatMap(collectStructureNodes(root), (node) => {
      return apply(
        name,
        node === root ? dirs : [node.path],
        node.contributed?.rules,
      );
    });
  });

  return [...unstructured, ...structured];
}
