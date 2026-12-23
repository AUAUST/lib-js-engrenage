import type { GenericSchema } from "valibot";

import type { roleSchema } from "#batiment/roles/config/schemas/roleSchema.ts";
import type { ResolvedRoleFields, Role } from "#batiment/roles/types";
import type { OutputOf } from "#foundation/options";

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
   * Validates `role`, which errors name `path`, and resolves its own options
   * apart from the contributed fields.
   *
   * @throws {Error} When `role` breaks the contract.
   */
  resolve(
    role: Role,
    path: string,
  ): {
    readonly declared: OutputOf<typeof roleSchema>;
    readonly fields: ResolvedRoleFields;
  };
}
