import type { RoleLocation } from "#batiment/roles/index.ts";
import type { MirrorRoot } from "#batiment/structure/types/MirrorRoot.ts";
import type { StructureKind } from "#batiment/structure/types/StructureKind.ts";
import type { StructureSource } from "#batiment/structure/types/StructureSource.ts";

export interface StructureParent {
  readonly kind: StructureKind | "root";
  readonly layers: readonly string[] | undefined;
  readonly childKind?: "domains";
  readonly scopes: readonly string[];
  readonly owned: readonly string[];
  readonly structured: boolean;
  readonly source: StructureSource;
  readonly location: RoleLocation;
  readonly mirrored?: MirrorRoot & {
    readonly subpath: string;
  };
}
