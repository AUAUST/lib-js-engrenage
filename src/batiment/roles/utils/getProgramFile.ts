import { programRoleName } from "#batiment/roles/constants";
import { listStaticFileGlobs } from "#batiment/roles/utils/listStaticFileGlobs";
import type { ResolvedRoles } from "#batiment/roles/types/ResolvedRoles";
import type { File } from "#types/File";

export function getProgramFile({ roles }: ResolvedRoles): File | undefined {
  return listStaticFileGlobs(roles[programRoleName]?.file)[0];
}
