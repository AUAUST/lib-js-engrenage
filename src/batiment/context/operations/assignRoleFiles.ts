import { join } from "node:path";

import { map } from "@auaust/toolkit/array";

import { listStructureFiles } from "#batiment/context/operations/listStructureFiles.ts";
import { matchFileRole } from "#batiment/structure";
import type { ReadableFilesystem } from "#batiment/files";
import type { ResolvedRoles } from "#batiment/roles";
import type { Directory, File } from "#types";

export async function assignRoleFiles(
  filesystem: ReadableFilesystem,
  path: Directory,
  roles: ResolvedRoles,
): Promise<(readonly [File, string | undefined])[]> {
  const files = await listStructureFiles(filesystem, path);

  return map(files, (file) => {
    return [
      join(path, file),
      matchFileRole(file, {
        named: [],
        enclosing: undefined,
        roles,
      }),
    ] as const;
  });
}
