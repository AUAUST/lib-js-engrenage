import { flatMap } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import type { NamespaceStructure } from "#batiment/structure/types";
import type { Globs } from "#types";

/**
 * The files of each discovered role of a namespace, where its walk classified
 * them, opt-in roles its namespaces enable included.
 */
export function listDiscoveredFiles({
  roles,
}: Pick<NamespaceStructure, "roles">): Globs {
  return flatMap(values(roles), ({ contract, files }) => {
    // @debt lists a discovered structured role's files without its ignores, the files of the roles nested in it, which `Globs` cannot exclude
    return contract.discovered ? files : [];
  });
}
