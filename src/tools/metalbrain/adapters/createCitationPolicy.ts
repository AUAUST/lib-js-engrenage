import { homedir } from "node:os";

import { filter } from "@auaust/toolkit/array";

import {
  createIgnoreMatcher,
  listUnsharedPaths,
  normalizeInnerPath,
} from "#tools/git";
import { listLocalFilePatterns } from "#tools/metalbrain/operations/listLocalFilePatterns.ts";
import { listCitations } from "#tools/metalbrain/utils/listCitations.ts";
import type { CitationPolicy } from "#metalbrain/records";
import type { LoadedConfig } from "#project/config";
import type { Directory } from "#types";

function isUnder(directory: Directory, path: string): boolean {
  return (
    directory !== "/" &&
    (path === directory || path.startsWith(`${directory}/`))
  );
}

/**
 * The citation policy of `config`'s project: uncitable are the paths another
 * checkout may lack and the `agents.citations.transient` ones, but none of
 * `agents.citations.lasting`.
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

    const lasts = createIgnoreMatcher(citations.lasting);

    return filter(paths, (path) => {
      return (unshared.has(path) || isTransient(path)) && !lasts(path);
    });
  }

  async function findUncitableCitations(text: string) {
    const citations = listCitations(text);

    const inner = new Set(
      filter([...citations.values()], (path) => {
        return normalizeInnerPath(path) !== undefined;
      }),
    );

    const uncitable = new Set(await findUncitablePaths([...inner]));

    return [...citations]
      .filter(([, path]) => {
        return (
          uncitable.has(path) ||
          isUnder(config.context.root, path) ||
          isUnder(homedir(), path)
        );
      })
      .map(([citation]) => citation);
  }

  async function isLasting(path: string) {
    const { citations } = await config.resolve("agents");

    return createIgnoreMatcher(citations.lasting)(path);
  }

  return {
    findUncitablePaths,
    findUncitableCitations,
    isLasting,
  };
}
