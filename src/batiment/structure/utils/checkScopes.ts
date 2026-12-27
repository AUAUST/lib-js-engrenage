import { includes } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import { isInsideScope } from "#batiment/scopes";
import type {
  BoundaryCause,
  BoundaryViolation,
  ImportEdge,
  ImportGrants,
} from "#batiment/structure/types";

function violation(cause: BoundaryCause): BoundaryViolation {
  return freeze({
    cause,
    boundary: undefined,
    fix: undefined,
  });
}

/**
 * Checks an import between scopes: never into a scope inside the importer's,
 * and into any other only by package name, through a declared dependency, onto
 * a subpath it exports.
 */
export function checkScopes(
  { scope, targetScope, resolved }: ImportEdge,
  { scopes }: ImportGrants,
): BoundaryViolation | undefined {
  if (
    scope === undefined ||
    targetScope === undefined ||
    scope === targetScope
  ) {
    return;
  }

  if (isInsideScope(targetScope, scope)) {
    return violation("innerScope");
  }

  if (resolved?.kind !== "scope") {
    return violation("scopePath");
  }

  if (includes(scopes.get(scope), targetScope) !== true) {
    return violation("scope");
  }

  return resolved.exported ? undefined : violation("unexportedSubpath");
}
