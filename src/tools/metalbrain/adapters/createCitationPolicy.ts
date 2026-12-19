import { filter } from "@auaust/toolkit/array";

import { createIgnoreMatcher, listUnsharedPaths } from "#tools/git";
import { listLocalFilePatterns } from "#tools/metalbrain/operations/listLocalFilePatterns.ts";
import { listCitations } from "#tools/metalbrain/utils/listCitations.ts";
import type { CitationPolicy } from "#metalbrain/records";
import type { LoadedConfig } from "#project/config";

/**
 * The citation policy of `config`'s project: uncitable are the paths
 * another checkout may lack, the local files included, and those
 * `agents.citations.transient` matches, but none `agents.citations.lasting`
 * matches.
 */
export function createCitationPolicy(config: LoadedConfig): CitationPolicy {
  async function findUncitablePaths(paths: readonly string[]) {
    if (paths.length === 0) {
      return [];
    }

    const [{ citations }, local] = await Promise.all([
      config.resolve("agents"),
      listLocalFilePatterns(config),
    ]);

    const unshared = new Set(
      await listUnsharedPaths(config.context.root, paths, local),
    );

    const isTransient = createIgnoreMatcher(citations.transient);

    const isLasting = createIgnoreMatcher(citations.lasting);

    return filter(paths, (path) => {
      return (unshared.has(path) || isTransient(path)) && !isLasting(path);
    });
  }

  async function findUncitableCitations(text: string) {
    const citations = listCitations(text);

    const uncitable = new Set(
      await findUncitablePaths([...new Set(citations.values())]),
    );

    return [...citations]
      .filter(([, path]) => uncitable.has(path))
      .map(([citation]) => citation);
  }

  return { findUncitablePaths, findUncitableCitations };
}
