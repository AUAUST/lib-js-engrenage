import { find } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { accessByVisibility } from "#project/package/constants";
import type { PackageJson, Visibility } from "#project/package/types";

export function resolveVisibility(
  declared: Visibility | undefined,
  packageJson: PackageJson,
): Visibility {
  if (declared !== undefined) {
    return declared;
  }

  const access = packageJson.optional.publishConfig?.access;

  const derived = find(entries(accessByVisibility), ([, value]) => {
    return value === access;
  });

  return derived?.[0] ?? "private";
}
