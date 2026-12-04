import type { DiscoveredWorkspace } from "#batiment/scopes/index.ts";
import type { Glob } from "#types/Glob.ts";

/**
 * A discovered workspace with the `workspaces` glob matching it, unset
 * when none does.
 */
export interface MatchedWorkspace extends DiscoveredWorkspace {
  readonly glob?: Glob;
}
