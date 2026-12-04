import type {
  EnvironmentInstance,
  EnvironmentPlacements,
  RegisteredEnvironment,
} from "#batiment/environments/index.ts";

export interface EnvironmentDiscovery {
  readonly registered: readonly RegisteredEnvironment[];
  /**
   * Where two environments place one path, the first registered wins, and an
   * `.environment.json` wins over the config.
   */
  readonly placements: EnvironmentPlacements;
  /**
   * One instance per registered environment and scope its placements reach.
   */
  readonly instances: readonly EnvironmentInstance[];
}
