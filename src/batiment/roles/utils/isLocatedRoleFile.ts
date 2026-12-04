import { listRolePlaceholders } from "#batiment/roles/utils/listRolePlaceholders.ts";
import type { ResolvedRoleContract } from "#batiment/roles/types/ResolvedRoleContract.ts";

export function isLocatedRoleFile(file: ResolvedRoleContract["file"]): boolean {
  return file !== undefined && listRolePlaceholders(file).length > 0;
}
