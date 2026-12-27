import { join, posix } from "node:path";

import { find, map, some } from "@auaust/toolkit/array";
import { memoize } from "@auaust/toolkit/function";
import { groupByToMap } from "@auaust/toolkit/iterable";
import { defined } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { collectStructureNodes } from "#batiment/structure/utils/collectStructureNodes.ts";
import { listMirrorRoots } from "#batiment/structure/utils/listMirrorRoots.ts";
import type {
  StructureKind,
  StructureMirror,
  StructureNode,
  StructureParent,
  TestsContext,
  UnclassifiedReason,
} from "#batiment/structure/types";

interface Mirror {
  readonly kind: StructureKind;
  readonly mirror?: StructureMirror;
  readonly reason?: UnclassifiedReason;
  readonly mirrored?: NonNullable<StructureParent["mirrored"]>;
  readonly counterpart?: StructureNode;
}

export function createMirrorClassifier(tests: TestsContext) {
  const counterparts = memoize(
    (namespace: string): ReadonlyMap<string, StructureNode> => {
      const structure = tests.namespaces[namespace]?.structure;

      return new Map(
        structure === undefined
          ? []
          : map(collectStructureNodes(structure.root), (node) => {
              return [node.path, node] as const;
            }),
      );
    },
  );

  const roots = groupByToMap(listMirrorRoots(tests), ({ key }) => key);
  const rootKeys = [...roots.keys()];

  // @debt a directory between a root key and a nested directory name mirrors its path without a counterpart, accepting tests placed in it, and a root key naming no directory never reaches a nested directory name below it (`lib` and `src/web/legacy` leave `tests/src` unknown)
  function isAboveRoot(key: string): boolean {
    return some(rootKeys, (rootKey) => startsWith(rootKey, `${key}/`));
  }

  return function classify(directory: string, parent: StructureParent): Mirror {
    const unknown = {
      kind: "unclassified",
      reason: "unknown root key",
    } as const;

    const { mirrored } = parent;

    const key = parent.kind === "root"
      ? directory
      : mirrored === undefined
        ? undefined
        : posix.join(mirrored.key, directory);

    const [root] = key === undefined ? [] : (roots.get(key) ?? []);

    if (root !== undefined) {
      return {
        kind: "mirror",
        mirror: {
          namespace: root.namespace,
          path: root.dirs[0] ?? root.namespace,
        },
        mirrored: {
          ...root,
          subpath: "",
        },
      };
    }

    if (key === undefined || mirrored === undefined) {
      return unknown;
    }

    const { namespace, dirs } = mirrored;
    const subpath = join(mirrored.subpath, directory);
    const fallback = join(dirs[0] ?? namespace, subpath);

    const found = tests.mirror
      ? find(
          map(dirs, (dir) => {
            return join(dir, subpath);
          }),
          (candidate) => {
            return counterparts(namespace).has(candidate);
          },
        )
      : fallback;

    const path = found ?? (isAboveRoot(key) ? fallback : undefined);

    const counterpart = found === undefined
      ? undefined
      : counterparts(namespace).get(found);

    return path === undefined
      ? { kind: "unclassified", reason: "missing counterpart" }
      : {
          kind: "mirror",
          mirror: {
            namespace,
            path,
          },
          mirrored: {
            namespace,
            key,
            dirs,
            subpath,
          },
          ...defined({ counterpart }),
        };
  };
}
