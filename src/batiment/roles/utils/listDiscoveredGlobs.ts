import { flatMap } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { listStaticFileGlobs } from "#batiment/roles/utils/listStaticFileGlobs.ts";
import type { ResolvedRoles } from "#batiment/roles/types/ResolvedRoles.ts";
import type { Globs } from "#types/Globs.ts";

export function listDiscoveredGlobs({ roles }: ResolvedRoles): Globs {
  return flatMap(entries(roles), ([name, { discovered, file }]) => {
    if (!discovered) {
      return [];
    }

    return file === undefined
      ? [`**/${name}/**`]
      : listStaticFileGlobs(file).map((glob) => `**/${glob}`);
  });
}
