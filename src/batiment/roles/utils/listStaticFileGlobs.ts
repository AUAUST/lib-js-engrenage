import { toArray } from "@auaust/toolkit/array";

import { isLocatedRoleFile } from "#batiment/roles/utils/isLocatedRoleFile.ts";
import type { ResolvedRoleContract } from "#batiment/roles/types/ResolvedRoleContract.ts";
import type { Globs } from "#types/Globs.ts";

export function listStaticFileGlobs(file: ResolvedRoleContract["file"]): Globs {
  return file === undefined || isLocatedRoleFile(file) ? [] : toArray(file);
}
