import { join } from "node:path";

import { assemble, map } from "@auaust/toolkit/array";
import { getOrSet } from "@auaust/toolkit/maplike";
import { entries, freeze, record } from "@auaust/toolkit/object";

import { listStaticFileGlobs, type ResolvedRoles } from "#batiment/roles";
import type { StructureNode, StructureRole } from "#batiment/structure/types";
import type { Directories, Directory, Glob } from "#types";

const anyFile: Glob = "**";

export function listStructureRoles(
  root: StructureNode,
  directories: Directories,
  rolesIn: ReadonlyMap<Directory, ResolvedRoles>,
): Readonly<Record<string, StructureRole>> {
  const files = new Map<string, Set<Glob>>();
  const ignores = new Map<string, Set<Glob>>();
  const contracts = new Map<string, StructureRole["contract"]>();

  function add(
    target: Map<string, Set<Glob>>,
    role: string,
    globs: readonly Glob[],
  ) {
    const set = getOrSet(target, role, () => {
      return new Set();
    });

    for (const glob of globs) {
      set.add(glob);
    }
  }

  function addFileRoles(directory: Directory, roles: ResolvedRoles) {
    for (const [name, contract] of entries(roles.roles)) {
      if (contract.file === undefined) {
        continue;
      }

      contracts.set(name, contract);

      add(
        files,
        name,
        map(listStaticFileGlobs(contract.file), (glob) => {
          return join(directory, glob);
        }),
      );
    }
  }

  function visit(node: StructureNode) {
    const roles = rolesIn.get(node.path);

    const contract = node.role === undefined
      ? undefined
      : roles?.roles[node.role];

    if (node.role !== undefined && contract !== undefined) {
      contracts.set(node.role, contract);
      add(files, node.role, [join(node.path, anyFile)]);

      add(
        ignores,
        node.role,
        map(node.children, (child) => join(child.path, anyFile)),
      );

      for (const name of contract.roles ?? []) {
        const nested = roles?.roles[name];

        if (nested?.file === undefined) {
          continue;
        }

        const globs = map(
          node.fileNames?.[name] ?? listStaticFileGlobs(nested.file),
          (glob) => join(node.path, glob),
        );

        contracts.set(name, nested);
        add(files, name, globs);
        add(ignores, node.role, globs);
      }
    } else if (node.kind !== "role" && roles !== undefined) {
      addFileRoles(node.path, roles);
    }

    for (const child of node.children) {
      visit(child);
    }
  }

  for (const directory of directories) {
    const roles = rolesIn.get(directory);

    if (roles !== undefined) {
      addFileRoles(directory, roles);
    }
  }

  for (const child of root.children) {
    visit(child);
  }

  return freeze(
    record(
      map([...contracts], ([name, contract]) => {
        return [
          name,
          freeze({
            contract,
            files: freeze(assemble(files.get(name))),
            ignores: freeze(assemble(ignores.get(name))),
          }),
        ] as const;
      }),
    ),
  );
}
