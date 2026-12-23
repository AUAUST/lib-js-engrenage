import type { ResolvedEffects } from "#batiment/effects";
import type { RoleContract } from "#batiment/roles/apis";
import type { Role } from "#batiment/roles/types/Role.ts";

export interface NamespaceRoles {
  readonly roles: readonly Role[];
  readonly contract: RoleContract;
  readonly fallback?: string | undefined;
  readonly effects: ResolvedEffects;
  readonly typeImports: boolean;
  readonly published: boolean;
}
