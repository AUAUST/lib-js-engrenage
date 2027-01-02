import type { ResolvedEffects } from "#batiment/effects";
import type { RoleContract } from "#batiment/roles/apis";
import type { Role } from "#batiment/roles/types/Role.ts";
import type { File } from "#types";

export interface NamespaceRoles {
  readonly roles: readonly Role[];
  /**
   * The roles a member enables by name, beside the opt-in ones of `roles`.
   */
  readonly available?: readonly Role[];
  /**
   * Names the source of one of `roles` or `available`.
   */
  locate?(role: Role): string;
  readonly contract: RoleContract;
  /**
   * The index file the languages of the roles' environments state, taken when
   * no role names one.
   */
  readonly languageIndexFile?: File | undefined;
  readonly fallback?: string | undefined;
  readonly effects: ResolvedEffects;
  readonly typeImports: boolean;
  readonly published: boolean;
}
