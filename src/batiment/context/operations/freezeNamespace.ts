import { freeze, values } from "@auaust/toolkit/object";

import type { NamespaceStructure, StructureNode } from "#batiment/structure";

function freezeNode(node: StructureNode): StructureNode {
  for (const child of node.children) {
    freezeNode(child);
  }

  for (const files of values(node.roleFiles ?? {})) {
    freeze(files);
  }

  for (const globs of values(node.fileNames ?? {})) {
    freeze(globs);
  }

  for (const violation of node.cardinality ?? []) {
    freeze(violation.files);
    freeze(violation.globs);
    freeze(violation);
  }

  for (const nested of [
    node.children,
    node.layers,
    node.mirror,
    node.strays,
    node.roleFiles,
    node.fileNames,
    node.cardinality,
  ]) {
    if (nested !== undefined) {
      freeze(nested);
    }
  }

  return freeze(node);
}

// @debt the role contracts keep the `file`, `accepts`, `roles` and `rules` values of their definitions unfrozen, since freezing them in place would freeze caller-owned preset values
export function freezeNamespace(
  structure: NamespaceStructure | undefined,
): NamespaceStructure | undefined {
  if (structure === undefined) {
    return;
  }

  freezeNode(structure.root);

  for (const role of values(structure.roles)) {
    freeze(role.files);
    freeze(role.ignores);
    freeze(role);
  }

  freeze(structure.dirs);
  freeze(structure.unclassified);
  freeze(structure.roles);

  for (const entry of structure.unreached) {
    freeze(entry.files);
    freeze(entry);
  }

  freeze(structure.unreached);

  freeze(structure.entries);

  for (const diagnostic of structure.diagnostics) {
    freeze(diagnostic.files);

    if (diagnostic.config !== undefined) {
      freeze(diagnostic.config);
    }

    freeze(diagnostic);
  }

  freeze(structure.diagnostics);

  return freeze(structure);
}
