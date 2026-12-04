import type { ResolvedRoleContract } from "#batiment/roles/index.ts";
import type { Globs } from "#types/Globs.ts";

export interface NamedFileRole {
  readonly name: string;
  readonly contract: ResolvedRoleContract;
  readonly globs: Globs;
}
