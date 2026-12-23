import type { MetadataField } from "#batiment/structure/types/MetadataField.ts";
import type { StructureRelation } from "#batiment/structure/types/StructureRelation.ts";
import type { Directory, File } from "#types";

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
    readonly qualified: MetadataField<boolean> | undefined;
    readonly roles:
      MetadataField<{ readonly enable: readonly string[] }> | undefined;
    readonly specifier: MetadataField<string> | undefined;
    readonly exports: MetadataField<Readonly<Record<string, File>>> | undefined;
    readonly internals: MetadataField<boolean> | undefined;
    readonly collects: MetadataField<readonly string[]> | undefined;
    readonly publicRoles: MetadataField<readonly string[]> | undefined;
    readonly public: MetadataField<boolean> | undefined;
  };
  /**
   * The fields extensions contribute that the metafile sets, by name.
   */
  readonly contributed: Readonly<Record<string, MetadataField<unknown>>>;
  readonly files: readonly File[];
}
