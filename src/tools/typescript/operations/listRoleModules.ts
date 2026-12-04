import { isBelow } from "#tools/typescript/utils/isBelow.ts";
import type { StructureNode } from "#batiment/structure/index.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { ModuleMatcher } from "#tools/typescript/types/ModuleMatcher.ts";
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
