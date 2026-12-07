import { join } from "node:path";

import { assemble } from "@auaust/toolkit/array";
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
    const set = target.get(role) ?? new Set();

    for (const glob of globs) {
      set.add(glob);
    }

    target.set(role, set);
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
        listStaticFileGlobs(contract.file).map((glob) => join(directory, glob)),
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
        node.children.map((child) => join(child.path, anyFile)),
      );

      for (const name of contract.roles ?? []) {
        const nested = roles?.roles[name];

        if (nested?.file === undefined) {
          continue;
        }

        const globs = (
          node.fileNames?.[name] ?? listStaticFileGlobs(nested.file)
        ).map((glob) => join(node.path, glob));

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
      [...contracts].map(([name, contract]) => {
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
