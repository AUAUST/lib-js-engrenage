import { declareSection } from "#foundation/options";
import { discoverDeclaredEnvironment } from "#project/environments";
import type { ConfigResolver } from "#project/config";

/**
 * A section holding what discovery finds of the `environment` declared.
 */
export function createDiscoveredSection(environment: string) {
  return declareSection({
    async resolve(_input, config: ConfigResolver) {
      const {
        dirs,
        active,
      } = await discoverDeclaredEnvironment(config, environment);

      return { active, dirs };
    },
  });
}
