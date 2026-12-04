import type { ResolvedRoleContract } from "#batiment/roles/index.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

export interface BarrelModule {
  readonly file: File;
  readonly contract: ResolvedRoleContract;
  readonly domain: Directory;
}
