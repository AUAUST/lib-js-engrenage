import type { ImportEdge } from "#batiment/structure/types";

/**
 * Whether an import leaves its importer's scope for another scope of the project.
 */
export function crossesScopes({ scope, targetScope }: ImportEdge): boolean {
  return (
    scope !== undefined && targetScope !== undefined && scope !== targetScope
  );
}
