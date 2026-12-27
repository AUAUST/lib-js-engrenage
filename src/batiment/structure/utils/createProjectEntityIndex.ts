import { relative, resolve } from "node:path";

import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { memoize, once } from "@auaust/toolkit/function";
import { values } from "@auaust/toolkit/object";

import { toPosixPath } from "#batiment/files";
import {
  createScopeFinder,
  type Scope,
  type ScopeTree,
} from "#batiment/scopes";
import type { EntityIndex, ProjectEntityIndex } from "#batiment/structure/apis";
import type { Directory, File } from "#types";

/**
 * Joins the entity indexes of the scopes of `tree`, answering each file,
 * absolute or relative to `root`, from its nearest scope's, which `indexScope`
 * creates on first need.
 */
export function createProjectEntityIndex({
  root,
  tree,
  indexScope,
}: {
  root: Directory;
  tree: ScopeTree;
  indexScope(scope: Scope): Promise<EntityIndex>;
}): ProjectEntityIndex {
  const scopes = new Map(
    map(values(tree.scopes), (scope) => [scope.dir, scope] as const),
  );

  const findScope = createScopeFinder(scopes.keys());
  const indexOnce = memoize(indexScope);

  function find<Value>(byScope: ReadonlyMap<Directory, Value>, file: File) {
    const dir = findScope(toPosixPath(relative(root, resolve(root, file))));
    const found = byScope.get(dir);

    if (found === undefined) {
      throw new Error(`The scope tree holds no scope at "${dir}"`);
    }

    return found;
  }

  const load = once(async (): Promise<EntityIndex> => {
    const indexes = new Map(
      await awaitAll(
        map([...scopes], async ([dir, scope]) => {
          return [dir, await indexOnce(scope)] as const;
        }),
      ),
    );

    return {
      entityOf: (file) => find(indexes, file).entityOf(file),
      scopeOf: (file) => find(indexes, file).scopeOf(file),
      structureOf: (file) => find(indexes, file).structureOf(file),
      specifierOf: (file) => find(indexes, file).specifierOf(file),
      entrySubpathOf: (file) => find(indexes, file).entrySubpathOf(file),
      withinStructure: (file) => find(indexes, file).withinStructure(file),
    };
  });

  return {
    async entityOf(file) {
      const index = await indexOnce(find(scopes, file));

      return index.entityOf(file);
    },
    load,
  };
}
