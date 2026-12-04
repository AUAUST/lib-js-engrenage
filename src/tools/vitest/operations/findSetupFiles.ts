import {
  listStaticFileGlobs,
  type ResolvedRoles,
} from "#batiment/roles/index.ts";
import { filesIn, type Filesystem } from "#foundation/filesystem/index.ts";
import { testsetup } from "#project/roles/index.ts";
import type { Directories } from "#types/Directories.ts";
import type { Files } from "#types/Files.ts";

export async function findSetupFiles({
  dirs,
  roles,
  filesystem,
}: {
  dirs: Directories;
  roles: ResolvedRoles;
  filesystem: Filesystem;
}): Promise<Files> {
  const globs = listStaticFileGlobs(roles.roles[testsetup().name]?.file);

  if (globs.length === 0) {
    return [];
  }

  return filesystem.glob(filesIn(dirs, globs));
}
