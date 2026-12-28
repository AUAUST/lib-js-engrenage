import type { ResolvedNamespaceFields } from "#batiment/scopes";
import type { DeclaredStructure } from "#batiment/structure/types/DeclaredStructure.ts";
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
        readonly roles: { readonly enable: readonly string[] } | undefined;
        readonly contributed: Partial<ResolvedNamespaceFields>;
        readonly source: StructureSource;
      }
    >
  >;
  readonly domains: Readonly<
    Record<
      string,
      DeclaredStructure["domains"][string] & {
        readonly source: StructureSource;
        readonly sources: FieldSources;
      }
    >
  >;
  readonly optOut: readonly Directory[];
  readonly strictness: "strict" | "loose";
}
