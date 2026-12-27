import { posix } from "node:path";

import { filter, flatMap, map, some, toSorted } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, freeze, record, values } from "@auaust/toolkit/object";

import { rootScope } from "#batiment/scopes/constants";
import type { Scope } from "#batiment/scopes";
import type { ConfigResolver } from "#project/config";
import type { Directory } from "#types";

const sourceNamespace = "src";

function isExposed({ namespaces }: Scope): boolean {
  return some(namespaces, ({ name, kind }) => {
    return name === sourceNamespace && (kind.inward ?? "sealed") !== "sealed";
  });
}

/**
 * The `exports` map of each unpublished scope a workspace declares as a
 * dependency, by scope directory: the package entries its `src` exposes, as a
 * published scope's build exports them, each at its source file; none when its
 * `src` namespace is sealed.
 */
export async function resolveScopeExports(
  config: ConfigResolver,
): Promise<ReadonlyMap<Directory, Readonly<Record<string, string>>>> {
  const root = await config.context.scope(rootScope);

  const [groups, traits, tree] = await awaitAll([
    config.resolve("workspaces"),
    root.resolve("traits"),
    config.resolve("scopes"),
  ]);

  const imported = new Set(
    flatMap(groups, ({ workspaces }) => {
      return flatMap(workspaces, ({ dependencies }) => dependencies);
    }),
  );

  const scopes = filter(values(tree.scopes), ({ dir }) => {
    return imported.has(dir) && !(dir === rootScope && traits.published);
  });

  const resolved = await awaitAll(
    map(scopes, async (scope) => {
      const scoped = await config.context.scope(scope.dir);

      const exposed = isExposed(scope)
        ? await scoped.resolve("src.exports")
        : undefined;

      const exports = toSorted(
        map(entries(exposed ?? {}), ([subpath, file]) => {
          return [subpath, `./${posix.relative(scope.dir, file)}`] as const;
        }),
        ([first], [second]) => first.localeCompare(second),
      );

      return [scope.dir, freeze(record(exports))] as const;
    }),
  );

  return new Map(resolved);
}
