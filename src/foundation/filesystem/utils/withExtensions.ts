import type { Glob } from "#types/Glob.ts";

/**
 * A glob matching `stem` followed by any of `extensions`, each with its leading
 * dot; braced only when several.
 */
export function withExtensions(
  stem: Glob,
  extensions: readonly string[],
): Glob {
  return extensions.length === 1
    ? `${stem}${extensions.join("")}`
    : `${stem}{${extensions.join(",")}}`;
}
