import type { CitationPolicy } from "#metalbrain/records";

/**
 * A citation policy finding every path citable.
 */
export const citeAnything: CitationPolicy = {
  findUncitablePaths: () => Promise.resolve([]),
  findUncitableCitations: () => Promise.resolve([]),
  isLasting: () => Promise.resolve(false),
};
