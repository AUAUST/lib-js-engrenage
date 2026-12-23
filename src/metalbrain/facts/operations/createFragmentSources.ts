import { filterMap, pluck } from "@auaust/toolkit/iterable";

import { resolveMetalbrainRoot } from "#metalbrain/facts/operations/resolveMetalbrainRoot.ts";
import type {
  FragmentExtension,
  FragmentSources,
} from "#metalbrain/facts/types";

/**
 * The fragment sources of the given active extensions: metalbrain's data root,
 * then each other package root of the extensions.
 */
export function createFragmentSources(
  extensions: readonly FragmentExtension[],
): FragmentSources {
  const roots = [
    resolveMetalbrainRoot(),
    ...filterMap(extensions, ({ root }) => {
      return root;
    }),
  ];

  return {
    extensions: new Set(pluck(extensions, "name")),
    origins: [...new Map(roots.map((root) => [root.href, root])).values()],
  };
}
