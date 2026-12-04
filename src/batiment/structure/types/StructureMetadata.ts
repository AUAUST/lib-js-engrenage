import type { ReexportMode } from "#batiment/roles/index.ts";
import type { MetadataField } from "#batiment/structure/types/MetadataField.ts";
import type { StructureRelation } from "#batiment/structure/types/StructureRelation.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

export interface StructureMetadata {
  readonly directory: Directory;
  readonly path: Directory;
  readonly kind: "namespace" | "domain";
  readonly fields: {
    readonly purpose: MetadataField<string> | undefined;
    readonly debt: MetadataField<string> | undefined;
    readonly layers: MetadataField<readonly string[]> | undefined;
    readonly relation: MetadataField<StructureRelation> | undefined;
    readonly children: MetadataField<"domains"> | undefined;
    readonly roles:
      MetadataField<{ readonly enable: readonly string[] }> | undefined;
    readonly specifier: MetadataField<string> | undefined;
    readonly exports: MetadataField<Readonly<Record<string, File>>> | undefined;
    readonly internals: MetadataField<boolean> | undefined;
    readonly reexport:
      MetadataField<ReexportMode | readonly ReexportMode[]> | undefined;
    readonly collects: MetadataField<readonly string[]> | undefined;
    readonly publicRoles: MetadataField<readonly string[]> | undefined;
    readonly public: MetadataField<boolean> | undefined;
  };
  readonly files: readonly File[];
}
