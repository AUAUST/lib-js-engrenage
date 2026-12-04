import { programRoleName } from "#batiment/roles/constants.ts";
import { listStaticFileGlobs } from "#batiment/roles/utils/listStaticFileGlobs.ts";
import type { ResolvedRoles } from "#batiment/roles/types/ResolvedRoles.ts";
import type { File } from "#types/File.ts";

export function getProgramFile({ roles }: ResolvedRoles): File | undefined {
  return listStaticFileGlobs(roles[programRoleName]?.file)[0];
}
