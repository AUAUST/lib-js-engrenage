import type {
  FragmentSources,
  MetalbrainPackage,
} from "#metalbrain/facts/types";

/**
 * Where a project's instruction fragments come from: metalbrain's package,
 * then the roots of the active `packages`, each once, with the names of the
 * active `features`.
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
     * The package roots fragments are also sought in.
     */
    packages?: readonly URL[];
  } = {},
): FragmentSources {
  const roots = [metalbrain.root, ...packages];

  return {
    metalbrain,
    extensions: new Set(features),
    origins: [...new Map(roots.map((root) => [root.href, root])).values()],
  };
}
