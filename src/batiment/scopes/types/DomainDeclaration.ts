import type { NamespaceDeclaration } from "#batiment/scopes/types/NamespaceDeclaration.ts";
import type { ResolvedDomainFields } from "#batiment/scopes/types/ResolvedDomainFields.ts";

// @debt the declared fields repeat the domain fields of `DeclaredStructure`, so each new field lands in two lists
export interface DomainDeclaration {
  readonly purpose: string | undefined;
  readonly debt: string | undefined;
  readonly roles: { readonly enable: readonly string[] };
  readonly collects: readonly string[] | undefined;
  readonly publicRoles: readonly string[] | undefined;
  readonly public: boolean | undefined;
  /**
   * The fields extensions contribute that the domain sets.
   */
  readonly contributed: Partial<ResolvedDomainFields>;
  readonly namespaces: Readonly<Record<string, NamespaceDeclaration>>;
  readonly domains: Readonly<Record<string, DomainDeclaration>>;
}
