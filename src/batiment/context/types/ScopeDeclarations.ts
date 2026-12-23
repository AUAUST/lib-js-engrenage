import type { NamespaceDeclarations } from "#batiment/context/types/NamespaceDeclarations.ts";
import type { DomainContract } from "#batiment/scopes";
import type { AddressResolver } from "#batiment/structure";

export interface ScopeDeclarations {
  /**
   * Gives the files of the scope's namespaces their public addresses; unset,
   * they have none.
   */
  readonly addresses?: AddressResolver;
  readonly domainContract: DomainContract;
  readonly namespaces: readonly NamespaceDeclarations[];
}
