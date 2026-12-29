/**
 * Orders two keys of a manifest's `imports` or `exports` holding a `*` as Node
 * tries them, the more specific first.
 */
export function compareSubpathPatterns(first: string, second: string): number {
  return (
    second.indexOf("*") - first.indexOf("*") || second.length - first.length
  );
}
