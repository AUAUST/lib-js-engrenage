import type { EffectCeilings } from "#batiment/effects";
import type { roleSurfaces } from "#batiment/roles/constants";
import type { ReexportMode } from "#batiment/roles/types/ReexportMode.ts";
import type { ResolvedRoleExports } from "#batiment/roles/types/ResolvedRoleExports.ts";
import type { ResolvedRoleFields } from "#batiment/roles/types/ResolvedRoleFields.ts";
import type { Glob, Globs } from "#types";

/**
 * A role's contract with every option of its preset and configuration resolved,
 * unset optional ones left `undefined`, and the fields extensions contribute.
 *
 * @experimental
 */
export interface ResolvedRoleContract extends ResolvedRoleFields {
  readonly file: Glob | Globs | undefined;
  readonly companions: Glob | Globs | undefined;
  readonly accepts: Glob | Globs | undefined;
  readonly nesting: number | "any";
  readonly roles: readonly string[] | undefined;
  readonly categories: boolean | undefined;
  readonly exports: ResolvedRoleExports;
  readonly index: boolean | "root";
  readonly public: boolean;
  readonly subpath: boolean | "root";
  readonly reexport: readonly ReexportMode[] | undefined;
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
