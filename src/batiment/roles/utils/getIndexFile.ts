import { defaultIndexFile, indexRoleName } from "#batiment/roles/constants";
import { listStaticFileGlobs } from "#batiment/roles/utils/listStaticFileGlobs.ts";
import type { ResolvedRoles } from "#batiment/roles/types";
import type { File } from "#types";

export function getIndexFile({ roles }: ResolvedRoles): File {
  return listStaticFileGlobs(roles[indexRoleName]?.file)[0] ?? defaultIndexFile;
}
