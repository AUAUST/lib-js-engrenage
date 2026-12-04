import {
  listStaticFileGlobs,
  type ResolvedRoleContract,
} from "#batiment/roles/index.ts";
import type { NamedFileRole } from "#batiment/structure/types/NamedFileRole.ts";
import type { StructureNode } from "#batiment/structure/types/StructureNode.ts";

export function listNamedFileRoles(
  names: readonly string[],
  contractOf: (name: string) => ResolvedRoleContract | undefined,
  fileNames: StructureNode["fileNames"],
): NamedFileRole[] {
  return names.flatMap((name): NamedFileRole[] => {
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
