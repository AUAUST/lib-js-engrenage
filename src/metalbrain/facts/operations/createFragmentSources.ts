import { filterMap, pluck } from "@auaust/toolkit/iterable";

import type {
  FragmentExtension,
  FragmentSources,
  MetalbrainPackage,
} from "#metalbrain/facts/types";

/**
 * The fragment sources of the given active extensions: the root of metalbrain's
 * own package, then each other package root of the extensions.
 */
export function createFragmentSources(
  metalbrain: MetalbrainPackage,
  extensions: readonly FragmentExtension[],
): FragmentSources {
  const roots = [
    metalbrain.root,
    ...filterMap(extensions, ({ root }) => {
      return root;
    }),
  ];

  return {
    metalbrain,
    extensions: new Set(pluck(extensions, "name")),
    origins: [...new Map(roots.map((root) => [root.href, root])).values()],
  };
}
