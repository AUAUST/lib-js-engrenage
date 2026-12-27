import { flatMap } from "@auaust/toolkit/array";

import {
  listStaticFileGlobs,
  type ResolvedRoleContract,
} from "#batiment/roles";
import type { NamedFileRole, StructureNode } from "#batiment/structure/types";

export function listNamedFileRoles(
  names: readonly string[],
  contractOf: (name: string) => ResolvedRoleContract | undefined,
  fileNames: StructureNode["fileNames"],
): NamedFileRole[] {
  return flatMap(names, (name): NamedFileRole[] => {
    const contract = contractOf(name);

    if (contract?.file === undefined) {
      return [];
    }

    const globs = fileNames?.[name] ?? listStaticFileGlobs(contract.file);

    return [
      {
        name,
        contract,
        globs,
      },
    ];
  });
}
