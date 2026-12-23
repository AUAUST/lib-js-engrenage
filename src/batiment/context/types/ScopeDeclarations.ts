import type { NamespaceDeclarations } from "#batiment/context/types/NamespaceDeclarations.ts";
import type { DomainContract } from "#batiment/scopes";

export interface ScopeDeclarations {
  readonly internals: boolean;
  readonly domainContract: DomainContract;
  readonly namespaces: readonly NamespaceDeclarations[];
}
