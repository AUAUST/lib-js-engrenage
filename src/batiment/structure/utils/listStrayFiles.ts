import { basename } from "node:path";

import { filter, map } from "@auaust/toolkit/array";

import { environmentMetadataFile } from "#batiment/environments/constants";
import {
  domainMetadataFile,
  namespaceMetadataFile,
  workspaceMetadataFile,
} from "#batiment/scopes/constants";
import { directoryPlaceholder } from "#batiment/structure/constants";
import type { File } from "#types";

const unowned: ReadonlySet<string> = new Set([
  domainMetadataFile,
  environmentMetadataFile,
  namespaceMetadataFile,
  workspaceMetadataFile,
  directoryPlaceholder,
]);

/**
 * The files matching no role, apart from metafiles and placeholders keeping their
 * directory in Git, which no role could own.
 */
export function listStrayFiles(
  assigned: readonly (readonly [File, string | undefined])[],
): File[] {
  return map(
    filter(assigned, ([file, role]) => {
      return role === undefined && !unowned.has(basename(file));
    }),
    ([file]) => file,
  );
}
