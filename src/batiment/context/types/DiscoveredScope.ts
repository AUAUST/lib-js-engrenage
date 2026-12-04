import type { ScopeRegistry } from "#batiment/context/types/ScopeRegistry.ts";
import type { Directory } from "#types/Directory.ts";

/**
 * A scope's directory, `.` for the root, with its registry.
 */
export interface DiscoveredScope {
  readonly dir: Directory;
  readonly registry: ScopeRegistry;
}
