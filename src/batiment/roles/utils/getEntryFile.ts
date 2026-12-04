import { entryRoleName } from "#batiment/roles/constants.ts";
import { listStaticFileGlobs } from "#batiment/roles/utils/listStaticFileGlobs.ts";
import type { ResolvedRoles } from "#batiment/roles/types";
import type { File } from "#types";

export function getEntryFile({ roles }: ResolvedRoles): File | undefined {
  return listStaticFileGlobs(roles[entryRoleName]?.file)[0];
}
