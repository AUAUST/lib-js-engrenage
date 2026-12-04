import type { StructureNode } from "#batiment/structure/index.ts";
import type { BarrelExport } from "#tools/typescript/types/BarrelExport.ts";
import type { BarrelModule } from "#tools/typescript/types/BarrelModule.ts";
import type { File } from "#types/File.ts";

export interface BarrelPlan {
  readonly file: File;
  readonly node: StructureNode;
  readonly modules: readonly BarrelModule[];
  readonly reexports: readonly BarrelExport[];
}
