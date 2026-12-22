import { join } from "node:path";

import { values } from "@auaust/toolkit/object";

import { listStructureFiles } from "#batiment/context/operations/listStructureFiles.ts";
import { listStaticFileGlobs, type ResolvedRoles } from "#batiment/roles";
import { matchFileRole } from "#batiment/structure";
import type { ReadableFilesystem } from "#batiment/files";
import type { Directory, File } from "#types";

export async function assignRoleFiles(
  filesystem: ReadableFilesystem,
  path: Directory,
  roles: ResolvedRoles,
): Promise<(readonly [File, string | undefined])[]> {
  const fileGlobs = values(roles.roles).flatMap(({ file }) => {
    return listStaticFileGlobs(file);
  });

  if (fileGlobs.length === 0) {
    return [];
  }

  const files = await listStructureFiles(filesystem, path);

  return files.map((file) => {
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
