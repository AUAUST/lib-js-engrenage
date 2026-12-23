import type { NamespaceDeclaration } from "#batiment/scopes/types/NamespaceDeclaration.ts";
import type { ResolvedDomainFields } from "#batiment/scopes/types/ResolvedDomainFields.ts";
import type { File } from "#types";

// @debt the declared fields repeat the domain fields of `DeclaredStructure` and `StructureOptions`, so each new field lands in three lists
export interface DomainDeclaration {
  readonly specifier: string | undefined;
  readonly exports: Readonly<Record<string, File>> | undefined;
  readonly purpose: string | undefined;
  readonly debt: string | undefined;
  readonly internals: boolean | undefined;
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
