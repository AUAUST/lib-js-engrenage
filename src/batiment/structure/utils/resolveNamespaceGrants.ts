import { filter, flatMap, includes, map, some } from "@auaust/toolkit/array";
import { freeze, keys, record } from "@auaust/toolkit/object";

import {
  resolveNamespaceGrant,
  type NamespaceInstance,
} from "#batiment/scopes";
import { rootScope } from "#batiment/scopes/constants";
import { getNamespaceCategory } from "#batiment/structure/utils/getNamespaceCategory.ts";
import type { ImportCategory, ImportGrants } from "#batiment/structure/types";

export function resolveNamespaceGrants(
  published: boolean,
  namespaces: readonly NamespaceInstance[],
): Pick<
  ImportGrants,
  "namespaces" | "surface" | "directories" | "elements" | "entries" | "variants"
> {
  // @debt only the root scope's namespaces hold the package entries, since the `internal-aliases` category names the root's aliases; each scope's own entries wait on per-scope aliases
  const entries = freeze(
    map(
      filter(namespaces, ({ scope, kind }) => {
        return scope === rootScope && kind.entries === true;
      }),
      ({ id }) => id,
    ),
  );

  const relations = map(namespaces, (importer) => {
    const targets = map(
      filter(namespaces, (target) => {
        return target.id !== importer.id;
      }),
      (target) => {
        return [target, resolveNamespaceGrant(importer, target)] as const;
      },
    );

    const forbidden = map(
      filter(targets, ([, grant]) => {
        return grant === undefined;
      }),
      ([target]) => {
        return getNamespaceCategory(target.id, entries);
      },
    );

    const surface = map(
      filter(targets, ([, grant]) => {
        return grant?.relation === "surface";
      }),
      ([target]) => target.id,
    );

    const directories = flatMap(targets, ([target, grant]) => {
      return grant?.dirs === undefined
        ? []
        : [[target.id, grant.dirs] as const];
    });

    return [
      importer.id,
      freeze(forbidden),
      freeze(surface),
      freeze(record(directories)),
    ] as const;
  });

  const consumers = map(
    filter(relations, ([, , surface]) => {
      return some(surface, (id) => includes(entries, id));
    }),
    ([name]) => name,
  );

  const reaches = freeze({
    "public-entries": freeze(["internal-aliases", ...consumers]),
    "internal-aliases": freeze(["public-entries"]),
  } as const satisfies Record<string, readonly ImportCategory[]>);

  const variants = flatMap(namespaces, ({ kind }) => {
    return kind.variants ?? [];
  });

  return freeze({
    namespaces: freeze(
      record(map(relations, ([name, forbidden]) => [name, forbidden] as const)),
    ),
    surface: freeze(
      record(
        map(
          filter(relations, ([, , surface]) => {
            return surface.length > 0;
          }),
          ([name, , surface]) => {
            return [name, surface] as const;
          },
        ),
      ),
    ),
    directories: freeze(
      record(
        map(
          filter(relations, ([, , , directories]) => {
            return keys(directories).length > 0;
          }),
          ([name, , , directories]) => {
            return [name, directories] as const;
          },
        ),
      ),
    ),
    elements: freeze(
      map(
        filter(namespaces, ({ kind }) => {
          return kind.structure === "domains";
        }),
        ({ id }) => {
          return id;
        },
      ),
    ),
    entries,
    variants: published
      ? freeze(
          record(
            map(variants, ({ name, through }) => {
              return [name, reaches[through]] as const;
            }),
          ),
        )
      : freeze({}),
  });
}
