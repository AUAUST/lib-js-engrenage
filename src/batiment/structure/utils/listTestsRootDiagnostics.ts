import { filter, flatMap, join, map } from "@auaust/toolkit/array";
import { groupByToMap } from "@auaust/toolkit/iterable";
import { freeze } from "@auaust/toolkit/object";

import { getNamespaceId } from "#batiment/scopes";
import { listMirrorRoots } from "#batiment/structure/utils/listMirrorRoots.ts";
import type { StructureDiagnostic } from "#batiment/report";
import type { MirrorRoot, TestsContext } from "#batiment/structure/types";
import type { Directory } from "#types";

/**
 * Lists the root keys several counterparts of the tests namespace `name` of
 * `scope` share, naming each namespace by its ID.
 */
export function listTestsRootDiagnostics(
  scope: Directory,
  name: string,
  tests: Pick<TestsContext, "namespaces">,
): readonly StructureDiagnostic[] {
  const id = getNamespaceId(scope, name);

  function describeRoot({ key, namespace }: MirrorRoot): string {
    const owner = `the ${getNamespaceId(scope, namespace)} namespace`;

    return key === namespace ? owner : `the ${key} directory of ${owner}`;
  }

  const shared = filter(
    [...groupByToMap(listMirrorRoots(tests), ({ key }) => key)],
    ([, roots]) => roots.length > 1,
  );

  return freeze(
    map(shared, ([key, roots]) => {
      return freeze({
        severity: "error" as const,
        code: "shared-tests-root-key" as const,
        message: `${id} root key ${key} names ${join(map(roots, describeRoot), " and ")}, each mirrored under its own root key: rename one`,
        blocking: true as const,
        namespace: id,
        files: freeze(flatMap(roots, ({ dirs }) => dirs)),
      });
    }),
  );
}
