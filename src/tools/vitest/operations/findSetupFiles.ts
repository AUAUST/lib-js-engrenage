import { listStaticFileGlobs, type ResolvedRoles } from "#batiment/roles/index";
import { filesIn, type Filesystem } from "#foundation/filesystem/index";
import { testsetup } from "#project/roles/index";
import type { Directories } from "#types/Directories";
import type { Files } from "#types/Files";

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
