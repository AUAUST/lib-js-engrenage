import type { EffectCeilings } from "#batiment/effects";
import type { roleSurfaces } from "#batiment/roles/constants";
import type { Glob, Globs } from "#types";

/**
 * Batiment's own options of a role, those of its preset and configuration
 * resolved, unset optional ones left `undefined`.
 *
 * @experimental
 */
export interface ResolvedRoleOptions {
  readonly file: Glob | Globs | undefined;
  readonly companions: Glob | Globs | undefined;
  readonly accepts: Glob | Globs | undefined;
  readonly nesting: number | "any";
  readonly roles: readonly string[] | undefined;
  readonly categories: boolean | undefined;
  readonly index: boolean | "root";
  readonly public: boolean;
  readonly subpath: boolean | "root";
  readonly collected: boolean;
  readonly surface: (typeof roleSurfaces)[number];
  readonly discovered: boolean;
  readonly optIn: boolean;
  readonly strict: boolean;
  readonly typeOnly: boolean;
  readonly stateful: boolean;
  readonly unique: boolean;
  readonly required: boolean;
  readonly effects: EffectCeilings;
  readonly purpose: string | undefined;
  readonly debt: string | undefined;
}

declare global {
  namespace Batiment {
    interface RoleOptions extends ResolvedRoleOptions {}
  }
}
