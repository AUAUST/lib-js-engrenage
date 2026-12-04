import { isBelow } from "#tools/typescript/utils/isBelow.ts";
import type { StructureNode } from "#batiment/structure";
import type { Filesystem } from "#foundation/filesystem";
import type { ModuleMatcher } from "#project/environments";
import type { Files } from "#types/Files.ts";

export async function listRoleModules(
  filesystem: Filesystem,
  node: StructureNode,
  isModule: ModuleMatcher,
): Promise<Files> {
  const files = await filesystem.list(node.path);

  return files.filter((file) => {
    return (
      isModule(file) &&
      !node.children.some((child) => isBelow(child.path, file))
    );
  });
}
