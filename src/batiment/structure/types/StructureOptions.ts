import type { OptionSource } from "#batiment/report/index.ts";
import type { ReexportMode } from "#batiment/roles/index.ts";
import type { StructureRelation } from "#batiment/structure/types/StructureRelation.ts";
import type { StructureSource } from "#batiment/structure/types/StructureSource.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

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
        readonly specifier: string | undefined;
        readonly exports: Readonly<Record<string, File>> | undefined;
        readonly purpose: string | undefined;
        readonly debt: string | undefined;
        readonly internals: boolean | undefined;
        readonly reexport: ReexportMode | readonly ReexportMode[] | undefined;
        readonly collects: readonly string[] | undefined;
        readonly publicRoles: readonly string[] | undefined;
        readonly public: boolean | undefined;
        readonly source: StructureSource;
        readonly sources: Readonly<
          Partial<
            Record<
              "exports" | "collects" | "publicRoles",
              {
                readonly files: readonly File[];
                readonly config?: OptionSource;
              }
            >
          >
        >;
      }
    >
  >;
  readonly optOut: readonly Directory[];
  readonly strictness: "strict" | "loose";
}
