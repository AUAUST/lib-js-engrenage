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

  const shared = [
    ...Map.groupBy(listMirrorRoots(tests), ({ key }) => key),
  ].filter(([, roots]) => roots.length > 1);

  return freeze(
    shared.map(([key, roots]) => {
      return freeze({
        severity: "error" as const,
        code: "shared-tests-root-key" as const,
        message: `${id} root key ${key} names ${roots.map(describeRoot).join(" and ")}, each mirrored under its own root key: rename one`,
        blocking: true as const,
        namespace: id,
        files: freeze(roots.flatMap(({ dirs }) => dirs)),
      });
    }),
  );
}
