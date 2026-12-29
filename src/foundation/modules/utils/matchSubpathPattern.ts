import { endsWith, split, startsWith } from "@auaust/toolkit/string";

// @debt lets the `*` stand for nothing, as TypeScript's `paths` do, where Node's `imports` and `exports` need at least one character
/**
 * What the `*` of a manifest's `imports` or `exports` key stands for in
 * `specifier`: empty for an exact key, `undefined` when it holds several
 * or does not match.
 */
export function matchSubpathPattern(
  pattern: string,
  specifier: string,
): string | undefined {
  const [prefix = "", suffix, ...rest] = split(pattern, "*");

  if (suffix === undefined) {
    return specifier === pattern ? "" : undefined;
  }

  return rest.length === 0 &&
    specifier.length >= prefix.length + suffix.length &&
    startsWith(specifier, prefix) &&
    endsWith(specifier, suffix)
    ? specifier.slice(prefix.length, specifier.length - suffix.length)
    : undefined;
}
