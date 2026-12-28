import type { StructureNode } from "#batiment/structure";

/**
 * What the node of a member enabling `roles` states of them.
 */
export function describeEnabledRoles(
  roles: { readonly enable: readonly string[] } | undefined,
): Pick<StructureNode, "enabledRoles"> {
  return roles === undefined || roles.enable.length === 0
    ? {}
    : { enabledRoles: roles.enable };
}
