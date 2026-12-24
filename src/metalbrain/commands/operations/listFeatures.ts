import {
  claudeFeature,
  metalbrainFeature,
  planningFeature,
} from "#metalbrain/commands/constants";
import type { ProjectSource } from "#metalbrain/commands/ports";

/**
 * The names `@extension` blocks know active in `source`'s project: metalbrain's
 * own, planning's only while `github.planning` is on, and its host's.
 */
export async function listFeatures(
  source: ProjectSource,
): Promise<ReadonlySet<string>> {
  const [
    { planning },
    hosted = [],
  ] = await Promise.all([source.loadGithub(), source.host.listFeatures?.()]);

  return new Set([
    metalbrainFeature,
    claudeFeature,
    ...(planning ? [planningFeature] : []),
    ...hosted,
  ]);
}
