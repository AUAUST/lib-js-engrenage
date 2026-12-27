import { filter, flatMap } from "@auaust/toolkit/array";
import { entries, getOwn } from "@auaust/toolkit/object";

import type { EnvironmentClaim } from "#batiment/scopes/ports";
import type { Directories } from "#types";

export function reconcileEnvironmentDirs(
  name: string,
  dirs: Directories,
  claims: Readonly<Record<string, EnvironmentClaim>>,
): Directories {
  if (getOwn(claims, name)?.dirs !== undefined) {
    return dirs;
  }

  const claimed = new Set(
    flatMap(entries(claims), ([owner, claim]) => {
      return owner === name ? [] : [...claim.owns, ...claim.named];
    }),
  );

  return filter(dirs, (directory) => !claimed.has(directory));
}
