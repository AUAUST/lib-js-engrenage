import { defaultIndexFile, indexRoleName } from "#batiment/roles/constants.ts";
import { listStaticFileGlobs } from "#batiment/roles/utils/listStaticFileGlobs.ts";
import type { ResolvedRoles } from "#batiment/roles/types/ResolvedRoles.ts";
import type { File } from "#types/File.ts";

export function getIndexFile({ roles }: ResolvedRoles): File {
  return listStaticFileGlobs(roles[indexRoleName]?.file)[0] ?? defaultIndexFile;
}
