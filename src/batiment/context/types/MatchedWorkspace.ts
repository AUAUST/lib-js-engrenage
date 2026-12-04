import type { DiscoveredWorkspace } from "#batiment/scopes";
import type { Glob } from "#types";

/**
 * A discovered workspace with the `workspaces` glob matching it, unset
 * when none does.
 */
export interface MatchedWorkspace extends DiscoveredWorkspace {
  readonly glob?: Glob;
}
