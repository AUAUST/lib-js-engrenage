import { matchesGlob, posix } from "node:path";

import { hasOwn, keys } from "@auaust/toolkit/object";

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
  const subpaths = collectStructureNodes(node)
    .map((each) => {
      return { subpath: posix.relative(directory, each.path), kind: each.kind };
    })
    .filter(({ subpath }) => {
      return subpath !== ".." && !subpath.startsWith("../");
    })
    .map(({ subpath, kind }) => {
      return { subpath: subpath === "" ? "." : subpath, kind };
    });

  const reached = new Set([".", ...subpaths.map(({ subpath }) => subpath)]);

  const domainSubpaths = subpaths
    .filter(({ kind }) => kind === "domain")
    .map(({ subpath }) => subpath);

  function entry(path: string, kind: "namespace" | "domain"): Unreached {
    return {
      path: addressOf(prefix, path),
      kind,
      config: hasOwn(
        kind === "namespace" ? declared.namespaces : declared.domains,
        path,
      ),
      files: metadata.find((located) => located.path === path)?.files ?? [],
    };
  }

  return [
    ...keys(merged.namespaces)
      .filter((path) => !reached.has(path))
      .map((path) => entry(path, "namespace")),
    ...keys(merged.domains)
      .filter((path) => {
        return (
          !reached.has(path) &&
          !domainSubpaths.some((subpath) => matchesGlob(subpath, path))
        );
      })
      .map((path) => entry(path, "domain")),
  ];
}

export function listUnreachedDeclarations(
  directories: readonly DirectoryDeclarations[],
): NamespaceStructure["unreached"] {
  const found = new Map<string, { entry: Unreached; count: number }>();

  function countDeclaring({ path, kind }: Unreached): number {
    return directories.filter(({ prefix, declared }) => {
      return keys(
        kind === "namespace" ? declared.namespaces : declared.domains,
      ).some((key) => addressOf(prefix, key) === path);
    }).length;
  }

  for (const unreached of directories.flatMap(listUnreachedIn)) {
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

  return [...found.values()]
    .filter(({ entry, count }) => {
      return !entry.config || count === countDeclaring(entry);
    })
    .map(({ entry }) => entry)
    .sort((left, right) => left.path.localeCompare(right.path));
}
