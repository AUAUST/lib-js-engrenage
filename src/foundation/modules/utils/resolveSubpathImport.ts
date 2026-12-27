import { filter, toSorted } from "@auaust/toolkit/array";
import { entries, getOwn } from "@auaust/toolkit/object";
import { endsWith, includes, split, startsWith } from "@auaust/toolkit/string";

import { resolveImportTarget } from "#foundation/modules/utils/resolveImportTarget.ts";

// @debt resolves `#` specifiers by hand, `default` conditions only, as Node resolves a specifier from another module only behind `--experimental-import-meta-resolve`
/**
 * The target `specifier` maps to through a manifest's `imports` map, relative to
 * the manifest, or `undefined` when no import matches it.
 */
export function resolveSubpathImport(
  imports: Readonly<Record<string, unknown>>,
  specifier: string,
): string | undefined {
  const exact = getOwn(imports, specifier);

  if (exact !== undefined) {
    return resolveImportTarget(exact);
  }

  const patterns = toSorted(
    filter(entries(imports), ([pattern]) => includes(pattern, "*")),
    ([first], [second]) => {
      return (
        second.indexOf("*") - first.indexOf("*") || second.length - first.length
      );
    },
  );

  for (const [pattern, conditions] of patterns) {
    const target = resolveImportTarget(conditions);

    if (target === undefined) {
      continue;
    }

    const [prefix = "", suffix = "", ...rest] = split(pattern, "*");

    if (
      rest.length === 0 &&
      specifier.length >= prefix.length + suffix.length &&
      startsWith(specifier, prefix) &&
      endsWith(specifier, suffix)
    ) {
      const captured = specifier.slice(
        prefix.length,
        specifier.length - suffix.length,
      );

      return target.replace("*", () => captured);
    }
  }
}
