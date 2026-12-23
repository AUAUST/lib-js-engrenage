import type { ResolvedRoleOptions } from "#batiment/roles/types/ResolvedRoleOptions.ts";
import type { RoleInput } from "#batiment/roles/types/RoleInput.ts";

export interface RoleDefinition extends Omit<
  ResolvedRoleOptions,
  | "effects"
  | "nesting"
  | "index"
  | "public"
  | "subpath"
  | "collected"
  | "surface"
  | "discovered"
  | "optIn"
  | "strict"
  | "typeOnly"
  | "stateful"
  | "unique"
  | "required"
> {
  readonly effects: RoleInput["effects"];
  readonly nesting: ResolvedRoleOptions["nesting"] | undefined;
  readonly index: ResolvedRoleOptions["index"] | undefined;
  readonly public: boolean | undefined;
  readonly subpath: ResolvedRoleOptions["subpath"] | undefined;
  readonly collected: boolean | undefined;
  readonly surface: ResolvedRoleOptions["surface"] | undefined;
  readonly discovered: boolean | undefined;
  readonly optIn: boolean | undefined;
  readonly strict: boolean | undefined;
  readonly typeOnly: boolean | undefined;
  readonly stateful: boolean | undefined;
  readonly unique: boolean | undefined;
  readonly required: boolean | undefined;
}
