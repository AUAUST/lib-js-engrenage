import type { ResolvedRoleContract } from "#batiment/roles";
import type { Directory, File } from "#types";

export interface BarrelModule {
  readonly file: File;
  readonly contract: ResolvedRoleContract;
  readonly domain: Directory;
}
