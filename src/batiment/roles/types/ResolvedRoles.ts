import type { ResolvedEffects } from "#batiment/effects";
import type { ResolvedRoleContract } from "#batiment/roles/types/ResolvedRoleContract.ts";
import type { File } from "#types";

export interface ResolvedRoles {
  readonly roles: Readonly<Record<string, ResolvedRoleContract>>;
  readonly languageIndexFile?: File | undefined;
  readonly fallback?: string | undefined;
  readonly aliases: Readonly<Record<string, string>>;
  readonly effects: ResolvedEffects;
}
