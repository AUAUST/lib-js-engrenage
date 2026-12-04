import { toSorted } from "@auaust/toolkit/array";
import { entries, getOwn } from "@auaust/toolkit/object";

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
    entries(imports).filter(([pattern]) => pattern.includes("*")),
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

    const [prefix = "", suffix = "", ...rest] = pattern.split("*");

    if (
      rest.length === 0 &&
      specifier.length >= prefix.length + suffix.length &&
      specifier.startsWith(prefix) &&
      specifier.endsWith(suffix)
    ) {
      const captured = specifier.slice(
        prefix.length,
        specifier.length - suffix.length,
      );

      return target.replace("*", () => captured);
    }
  }
}
