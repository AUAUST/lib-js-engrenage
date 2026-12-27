import { filter, map, only } from "@auaust/toolkit/array";
import { max } from "@auaust/toolkit/math";
import { entries } from "@auaust/toolkit/object";
import { endsWith, split, startsWith } from "@auaust/toolkit/string";

import { resolveImportTarget } from "#foundation/modules";
import type { SubpathImports } from "#project/package";
import type { File } from "#types";

interface Match {
  readonly specifier: string;
  readonly specificity: number;
}

function matchSpecifier(
  specifier: string,
  target: string,
  file: File,
): Match | null {
  const [targetPrefix = "", targetSuffix, ...rest] = split(target, "*");

  if (targetSuffix === undefined) {
    return target === file ? { specifier, specificity: Infinity } : null;
  }

  if (rest.length > 0) {
    throw new Error(
      `Subpath import "${specifier}" has several "*" in its target "${target}"`,
    );
  }

  const fits = (
    file.length >= targetPrefix.length + targetSuffix.length &&
    startsWith(file, targetPrefix) &&
    endsWith(file, targetSuffix)
  );

  if (!fits) {
    return null;
  }

  const captured = file.slice(
    targetPrefix.length,
    file.length - targetSuffix.length,
  );

  return {
    specifier: specifier.replace("*", () => captured),
    specificity: targetPrefix.length,
  };
}

/**
 * Returns the `#` specifier importing `file` through the subpath import whose
 * target matches it most specifically, an exact target first.
 *
 * @throws {Error} No import matches, the most specific ones tie, or a target
 * holds several `*`.
 */
export function resolveImportSpecifier(
  imports: SubpathImports,
  file: File,
): string {
  const relativeFile = startsWith(file, "./") ? file : `./${file}`;

  const matches: Match[] = [];

  for (const [specifier, conditions] of entries(imports)) {
    const target = resolveImportTarget(conditions);

    if (target === undefined) {
      continue;
    }

    const match = matchSpecifier(specifier, target, relativeFile);

    if (match !== null) {
      matches.push(match);
    }
  }

  const best = max(...map(matches, ({ specificity }) => specificity));

  const matched = only(
    filter(matches, ({ specificity }) => {
      return specificity === best;
    }),
  );

  if (matched === undefined) {
    throw new Error(
      `Expected one subpath import for "${file}", found ${matches.length}`,
    );
  }

  return matched.specifier;
}
