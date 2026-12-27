import { includes } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import { crossesScopes } from "#batiment/structure/utils/crossesScopes.ts";
import { getImportCategory } from "#batiment/structure/utils/getImportCategory.ts";
import type {
  BoundaryViolation,
  ImportEdge,
  ImportGrants,
} from "#batiment/structure/types";

export function checkTests(
  edge: ImportEdge,
  { variants, entries }: ImportGrants,
): BoundaryViolation | undefined {
  const variant = edge.importer?.variant;

  if (variant === undefined || crossesScopes(edge)) {
    return;
  }

  const category = getImportCategory(edge, entries);

  return category !== undefined &&
    includes(variants[variant], category) === true
    ? freeze({
        cause: "testVariant",
        boundary: undefined,
        fix: undefined,
        category,
      })
    : undefined;
}
