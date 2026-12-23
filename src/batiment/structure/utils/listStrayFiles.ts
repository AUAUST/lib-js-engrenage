import { basename } from "node:path";

import { environmentMetadataFile } from "#batiment/environments/constants";
import {
  domainMetadataFile,
  namespaceMetadataFile,
  workspaceMetadataFile,
} from "#batiment/scopes/constants";
import type { File } from "#types";

const metafiles: ReadonlySet<string> = new Set([
  domainMetadataFile,
  environmentMetadataFile,
  namespaceMetadataFile,
  workspaceMetadataFile,
]);

export function listStrayFiles(
  assigned: readonly (readonly [File, string | undefined])[],
): File[] {
  return assigned
    .filter(([file, role]) => {
      return role === undefined && !metafiles.has(basename(file));
    })
    .map(([file]) => file);
}
