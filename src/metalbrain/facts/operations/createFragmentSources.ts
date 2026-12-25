import { partition } from "@auaust/toolkit/array";

import type {
  ContributingPackage,
  FragmentSources,
  MetalbrainPackage,
} from "#metalbrain/facts/types";

/**
 * Where a project's instruction fragments come from: metalbrain's package, then
 * the roots of the active `packages`, each once, but those shipping another's
 * texts, with the names of the active `features`. Metalbrain's package registers
 * all it ships once it is itself among `packages`.
 */
export function createFragmentSources(
  metalbrain: MetalbrainPackage,
  {
    features = [],
    packages = [],
  }: {
    /**
     * The names `@extension` blocks keep their content for.
     */
    features?: Iterable<string>;
    /**
     * The packages fragments are also sought in.
     */
    packages?: readonly ContributingPackage[];
  } = {},
): FragmentSources {
  const contributors = packages.filter(({ root }) => {
    return root.href !== metalbrain.root.href;
  });

  const [
    others,
    owners,
  ] = partition(contributors, ({ shipsOthers = false }) => shipsOthers);

  const isContributor = contributors.length < packages.length;

  const unchecked = metalbrain.shipsOthers === true && !isContributor
    ? [metalbrain, ...others]
    : others;

  const roots = [metalbrain, ...owners].map(({ root }) => root);

  return {
    metalbrain,
    extensions: new Set(features),
    origins: [...new Map(roots.map((root) => [root.href, root])).values()],
    unchecked: new Set(unchecked.map(({ root }) => root.href)),
  };
}
