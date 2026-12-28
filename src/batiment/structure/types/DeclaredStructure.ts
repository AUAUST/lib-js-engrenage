import type {
  ResolvedDomainFields,
  ResolvedNamespaceFields,
} from "#batiment/scopes";
import type { StructureRelation } from "#batiment/structure/types/StructureRelation.ts";
import type { Directory } from "#types";

export interface DeclaredStructure {
  readonly namespaces: Readonly<
    Record<
      Directory,
      {
        readonly layers: readonly string[] | undefined;
        readonly relation: StructureRelation | undefined;
        readonly children: "domains" | undefined;
        readonly purpose: string | undefined;
        readonly debt: string | undefined;
        readonly roles: { readonly enable: readonly string[] } | undefined;
        readonly contributed: Partial<ResolvedNamespaceFields>;
      }
    >
  >;
  readonly domains: Readonly<
    Record<
      string,
      {
        readonly purpose: string | undefined;
        readonly debt: string | undefined;
        readonly roles: { readonly enable: readonly string[] } | undefined;
        readonly collects: readonly string[] | undefined;
        readonly publicRoles: readonly string[] | undefined;
        readonly public: boolean | undefined;
        readonly contributed: Partial<ResolvedDomainFields>;
      }
    >
  >;
}
