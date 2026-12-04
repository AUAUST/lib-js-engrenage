import type { BoundaryCause } from "#batiment/structure/types/BoundaryCause.ts";
import type { ImportCategory } from "#batiment/structure/types/ImportCategory.ts";
import type { LineageMember } from "#batiment/structure/types/LineageMember.ts";
import type { Directories } from "#types/Directories.ts";
import type { Directory } from "#types/Directory.ts";

export interface BoundaryViolation {
  readonly cause: BoundaryCause;
  readonly boundary: LineageMember | undefined;
  readonly fix: string | undefined;
  readonly category?: ImportCategory;
  readonly unclassified?: Directory;
  readonly directories?: Directories;
}
