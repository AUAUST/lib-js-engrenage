import { indexRoleName } from "#batiment/roles/constants";
import { listStaticFileGlobs } from "#batiment/roles/utils/listStaticFileGlobs.ts";
import type { ResolvedRoles } from "#batiment/roles/types";
import type { File } from "#types";

/**
 * The file making a directory a domain: the one the index role names, else the
 * one the environment's languages state, if any.
 */
export function getIndexFile({
  roles,
  languageIndexFile,
}: ResolvedRoles): File | undefined {
  return (
    listStaticFileGlobs(roles[indexRoleName]?.file)[0] ?? languageIndexFile
  );
}
