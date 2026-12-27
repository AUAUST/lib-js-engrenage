import { flatMap, isNonEmptyArray, join } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import type { Extension } from "#project/config/types";

import manifest from "#package.json" with { type: "json" };

/**
 * Checks the engrenage range each extension declares, loading semver
 * only when one does.
 *
 * @throws When a range is invalid or excludes the running engrenage.
 */
export async function checkCompatibility(
  extensions: readonly Extension[],
): Promise<void> {
  const declared = flatMap(extensions, ({ name, compatibility }) => {
    return compatibility === undefined
      ? []
      : [{ name, range: compatibility.engrenage }];
  });

  if (!isNonEmptyArray(declared)) {
    return;
  }

  const [{ default: satisfies }, { default: validRange }] = await awaitAll([
    import("semver/functions/satisfies.js"),
    import("semver/ranges/valid.js"),
  ]);

  const findings = flatMap(declared, ({ name, range }) => {
    if (validRange(range) === null) {
      return [`${name} declares the invalid engrenage range "${range}"`];
    }

    return satisfies(manifest.version, range, {
      includePrerelease: true,
    })
      ? []
      : [
          `${name} requires engrenage ${range}, but ${manifest.version} is installed`,
        ];
  });

  if (isNonEmptyArray(findings)) {
    throw new Error(`Incompatible extensions:\n${join(findings, "\n")}`);
  }
}
