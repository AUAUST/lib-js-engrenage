import { flatMap, isNonEmptyArray } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";
import type { OptionPath } from "@auaust/nexus/options";

import type { DomainDeclaration, NamespaceDeclaration } from "#batiment/scopes";

/**
 * The path of each option of `structure`, itself at `root`, enabling roles
 * in a namespace.
 */
export function listEnabledRolePaths({
  root,
  structure,
}: {
  root: OptionPath;
  structure: NamespaceDeclaration;
}): OptionPath[] {
  function visitChildren(
    node: NamespaceDeclaration | DomainDeclaration,
    option: OptionPath,
  ): OptionPath[] {
    return [
      ...flatMap(entries(node.namespaces), ([name, child]) => {
        return visitNamespace(child, [...option, "namespaces", name]);
      }),
      ...flatMap(entries(node.domains), ([name, child]) => {
        return visitChildren(child, [...option, "domains", name]);
      }),
    ];
  }

  function visitNamespace(
    node: NamespaceDeclaration,
    option: OptionPath,
  ): OptionPath[] {
    const nested = visitChildren(node, option);

    return isNonEmptyArray(node.roles.enable)
      ? [[...option, "roles", "enable"], ...nested]
      : nested;
  }

  return visitNamespace(structure, root);
}
