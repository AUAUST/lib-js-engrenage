import { role } from "#batiment/roles/utils/role.ts";
import type { Role, RolePreset } from "#batiment/roles/types";

/**
 * Creates a role preset declaring a role with `defaults`, for a project or an
 * extension to declare its own roles.
 */
export function createRolePreset(defaults: Role): RolePreset {
  return function preset(options = {}) {
    return role({ ...defaults, ...options });
  };
}
