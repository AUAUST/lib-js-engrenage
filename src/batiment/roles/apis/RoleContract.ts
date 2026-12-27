import type { GenericSchema } from "valibot";

import type { OutputOf } from "@auaust/nexus/options";

import type { FieldOwner } from "#batiment/languages";
import type { roleSchema } from "#batiment/roles/config/schemas/roleSchema.ts";
import type {
  ResolvedRoleContract,
  ResolvedRoleFields,
  Role,
} from "#batiment/roles/types";
import type { OptionPlacement } from "#foundation/options";

/**
 * The role contract of a project: batiment's own options and the fields its
 * extensions contribute.
 */
export interface RoleContract {
  /**
   * Validates a role and those nested in it, refusing any key no one declares.
   */
  readonly schema: GenericSchema<Role>;
  /**
   * Validates `role`, which errors name `placement`, and resolves its own options
   * apart from the contributed fields, which `complete` finishes.
   *
   * @throws {Error} When `role` breaks the contract.
   */
  resolve(
    role: Role,
    placement: OptionPlacement,
  ): {
    readonly declared: OutputOf<typeof roleSchema>;
    readonly fields: Readonly<Record<string, unknown>>;
  };
  /**
   * Completes the contributed `fields` of `role`, each from its own value and
   * the role's options.
   *
   * @throws {Error} When a field refuses its value on `role`.
   */
  complete(
    fields: Readonly<Record<string, unknown>>,
    role: FieldOwner,
  ): ResolvedRoleFields;
  /**
   * The texts stating the contributed fields of `contract` in project maps,
   * in contribution order.
   */
  print(contract: ResolvedRoleContract): readonly string[];
}
