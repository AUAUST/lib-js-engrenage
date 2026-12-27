import { filter, flatMap, join, map } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import { findGraphCycles } from "#batiment/scopes/utils/findGraphCycles.ts";
import { resolveNamespaceGrant } from "#batiment/scopes/utils/resolveNamespaceGrant.ts";
import type {
  StructureDiagnostic,
  StructureDiagnosticCode,
} from "#batiment/report";
import type { NamespaceInstance, ScopePackage } from "#batiment/scopes/types";

function createDiagnostic(
  code: StructureDiagnosticCode,
  message: string,
  path: readonly string[],
): StructureDiagnostic {
  return freeze({
    severity: "error",
    code,
    message: `${message}: ${join(path, " → ")}`,
    files: freeze([]),
  });
}

function linkNamespaces(
  namespaces: readonly NamespaceInstance[],
): ReadonlyMap<string, readonly string[]> {
  return new Map(
    map(namespaces, (importer) => {
      const targets = filter(namespaces, (target) => {
        return (
          target.id !== importer.id &&
          resolveNamespaceGrant(importer, target) !== undefined
        );
      });

      return [importer.id, map(targets, ({ id }) => id)] as const;
    }),
  );
}

/**
 * Lists the breaches of the graphs between scopes and between top-level
 * namespaces: cycles over scope dependencies, cycles over namespace rights, and
 * published scopes installing an unpublished one.
 */
export function listGraphDiagnostics(
  namespaces: readonly NamespaceInstance[],
  packages: readonly ScopePackage[],
): readonly StructureDiagnostic[] {
  const dependencies = new Map(
    map(packages, ({ scope, dependencies: scopes }) => {
      return [scope, scopes] as const;
    }),
  );

  const published = filter(packages, (entry) => entry.published);
  const publishedScopes = new Set(map(published, ({ scope }) => scope));

  return freeze([
    ...map(findGraphCycles(dependencies), (cycle) => {
      return createDiagnostic(
        "scope-cycle",
        "scopes depending on each other",
        cycle,
      );
    }),
    ...map(findGraphCycles(linkNamespaces(namespaces)), (cycle) => {
      return createDiagnostic(
        "rights-cycle",
        "top-level namespaces granted imports of each other",
        cycle,
      );
    }),
    ...flatMap(published, ({ scope, installed }) => {
      return map(
        filter(installed, (dependency) => {
          return !publishedScopes.has(dependency);
        }),
        (dependency) => {
          return createDiagnostic(
            "published-on-private",
            "published scope depending on an unpublished one",
            [scope, dependency],
          );
        },
      );
    }),
  ]);
}
