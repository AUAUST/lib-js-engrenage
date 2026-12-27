import { matchesGlob, posix } from "node:path";

import { filter, find, flatMap, map, some, sort } from "@auaust/toolkit/array";
import { hasOwn, keys } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { collectStructureNodes } from "#batiment/structure/utils/collectStructureNodes.ts";
import type {
  DeclaredStructure,
  NamespaceStructure,
  StructureMetadata,
  StructureNode,
  StructureOptions,
} from "#batiment/structure/types";
import type { Directory } from "#types";

type Unreached = NamespaceStructure["unreached"][number];

interface DirectoryDeclarations {
  readonly directory: Directory;
  readonly node: StructureNode;
  /**
   * The name prefixing its paths, when it is qualified.
   */
  readonly prefix: string | undefined;
  readonly declared: DeclaredStructure;
  readonly merged: Pick<StructureOptions, "namespaces" | "domains">;
  readonly metadata: readonly StructureMetadata[];
}

function addressOf(prefix: string | undefined, path: string): string {
  return prefix === undefined ? path : `${prefix}/${path}`;
}

function listUnreachedIn({
  directory,
  node,
  prefix,
  declared,
  merged,
  metadata,
}: DirectoryDeclarations): Unreached[] {
  const subpaths = map(
    filter(
      map(collectStructureNodes(node), (each) => {
        return {
          subpath: posix.relative(directory, each.path),
          kind: each.kind,
        };
      }),
      ({ subpath }) => {
        return subpath !== ".." && !startsWith(subpath, "../");
      },
    ),
    ({ subpath, kind }) => {
      return { subpath: subpath === "" ? "." : subpath, kind };
    },
  );

  const reached = new Set([".", ...map(subpaths, ({ subpath }) => subpath)]);

  const domainSubpaths = map(
    filter(subpaths, ({ kind }) => {
      return kind === "domain";
    }),
    ({ subpath }) => {
      return subpath;
    },
  );

  function entry(path: string, kind: "namespace" | "domain"): Unreached {
    return {
      path: addressOf(prefix, path),
      kind,
      config: hasOwn(
        kind === "namespace" ? declared.namespaces : declared.domains,
        path,
      ),
      files: find(metadata, (located) => located.path === path)?.files ?? [],
    };
  }

  return [
    ...map(
      filter(keys(merged.namespaces), (path) => {
        return !reached.has(path);
      }),
      (path) => {
        return entry(path, "namespace");
      },
    ),
    ...map(
      filter(keys(merged.domains), (path) => {
        return (
          !reached.has(path) &&
          !some(domainSubpaths, (subpath) => matchesGlob(subpath, path))
        );
      }),
      (path) => entry(path, "domain"),
    ),
  ];
}

export function listUnreachedDeclarations(
  directories: readonly DirectoryDeclarations[],
): NamespaceStructure["unreached"] {
  const found = new Map<string, { entry: Unreached; count: number }>();

  function countDeclaring({ path, kind }: Unreached): number {
    return filter(directories, ({ prefix, declared }) => {
      return some(
        keys(kind === "namespace" ? declared.namespaces : declared.domains),
        (key) => addressOf(prefix, key) === path,
      );
    }).length;
  }

  for (const unreached of flatMap(directories, listUnreachedIn)) {
    const key = `${unreached.kind}:${unreached.path}`;
    const previous = found.get(key);

    found.set(key, {
      entry: previous === undefined
        ? unreached
        : {
            ...previous.entry,
            files: [...previous.entry.files, ...unreached.files],
          },
      count: (previous?.count ?? 0) + 1,
    });
  }

  return sort(
    map(
      filter([...found.values()], ({ entry, count }) => {
        return !entry.config || count === countDeclaring(entry);
      }),
      ({ entry }) => {
        return entry;
      },
    ),
    (left, right) => {
      return left.path.localeCompare(right.path);
    },
  );
}
