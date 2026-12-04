import { executableRoleName } from "#batiment/roles/constants.ts";
import { listStaticFileGlobs } from "#batiment/roles/utils/listStaticFileGlobs.ts";
import type { ResolvedRoles } from "#batiment/roles/types";
import type { File } from "#types";

export function getExecutableFile({ roles }: ResolvedRoles): File | undefined {
  return listStaticFileGlobs(roles[executableRoleName]?.file)[0];
}
