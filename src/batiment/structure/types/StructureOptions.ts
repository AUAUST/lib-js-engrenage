import type { ResolvedDomainFields } from "#batiment/scopes";
import type { FieldSources } from "#batiment/structure/types/FieldSources.ts";
import type { StructureRelation } from "#batiment/structure/types/StructureRelation.ts";
import type { StructureSource } from "#batiment/structure/types/StructureSource.ts";
import type { Directory } from "#types";

export interface StructureOptions {
  readonly namespaces: Readonly<
    Record<
      Directory,
      {
        readonly layers: readonly string[] | undefined;
        readonly relation: StructureRelation;
        readonly children: "domains" | undefined;
        readonly purpose: string | undefined;
        readonly debt: string | undefined;
        readonly roles: { readonly enable: readonly string[] };
        readonly source: StructureSource;
      }
    >
  >;
  // @debt the domain fields repeat those of `DeclaredStructure`, which this type could extend with `source`
  readonly domains: Readonly<
    Record<
      string,
      {
        readonly purpose: string | undefined;
        readonly debt: string | undefined;
        readonly collects: readonly string[] | undefined;
        readonly publicRoles: readonly string[] | undefined;
        readonly public: boolean | undefined;
        readonly contributed: Partial<ResolvedDomainFields>;
        readonly source: StructureSource;
        readonly sources: FieldSources;
      }
    >
  >;
  readonly optOut: readonly Directory[];
  readonly strictness: "strict" | "loose";
}
