import { createProjectConfig } from "#project/config";
import type { RoleContract } from "#batiment/roles";

/**
 * Resolves the role contract of a project listing no extension.
 */
export function resolveBuiltinRoleContract(): Promise<RoleContract> {
  return createProjectConfig({
    root: import.meta.dirname,
    raw: {},
    configFile: undefined,
  }).resolve("roles.contract");
}
