import { flatMap } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { listStaticFileGlobs } from "#batiment/roles/utils/listStaticFileGlobs.ts";
import type { ResolvedRoles } from "#batiment/roles/types";
import type { Globs } from "#types";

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
