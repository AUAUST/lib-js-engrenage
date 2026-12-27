import { filter, flatMap } from "@auaust/toolkit/array";
import { entries, hasOwn, keys } from "@auaust/toolkit/object";
import type { OptionPath } from "@auaust/nexus/options";

import type { DomainDeclaration, NamespaceDeclaration } from "#batiment/scopes";

export function listKindConflictPaths({
  root,
  structure,
}: {
  root: OptionPath;
  structure: NamespaceDeclaration;
}): OptionPath[] {
  function visit(
    node: NamespaceDeclaration | DomainDeclaration,
    option: OptionPath,
  ): OptionPath[] {
    const conflicts = flatMap(
      filter(keys(node.namespaces), (name) => {
        return hasOwn(node.domains, name);
      }),
      (name) => {
        return [
          [...option, "namespaces", name],
          [...option, "domains", name],
        ];
      },
    );

    const namespaces = flatMap(entries(node.namespaces), ([name, child]) => {
      return visit(child, [...option, "namespaces", name]);
    });

    const domains = flatMap(entries(node.domains), ([name, child]) => {
      return visit(child, [...option, "domains", name]);
    });

    return [...conflicts, ...namespaces, ...domains];
  }

  return visit(structure, root);
}
