import { toArray } from "@auaust/toolkit/array";

import { isLocatedRoleFile } from "#batiment/roles/utils/isLocatedRoleFile.ts";
import type { ResolvedRoleContract } from "#batiment/roles/types";
import type { Globs } from "#types";

export function listStaticFileGlobs(file: ResolvedRoleContract["file"]): Globs {
  return file === undefined || isLocatedRoleFile(file) ? [] : toArray(file);
}
