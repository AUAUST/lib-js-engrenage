import { Document, isMap } from "yaml";

import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { pnpmWorkspaceFile } from "#constants";
import { parseYamlMapping } from "#foundation/yaml";
import { addWorkspaceSettings } from "#tools/pnpm/utils/addWorkspaceSettings.ts";
import type { LoadedConfig } from "#project/config";

export async function syncWorkspaceFile({ resolve, context }: LoadedConfig) {
  const [
    workspaces,
    filesystem,
  ] = await awaitAll([resolve("workspaces"), context.filesystem]);

  const content = await filesystem.read(pnpmWorkspaceFile);

  if (content === undefined && workspaces.length === 0) {
    return;
  }

  const document = content === undefined
    ? new Document()
    : parseYamlMapping(content, pnpmWorkspaceFile);

  if (workspaces.length > 0) {
    const packages = map(workspaces, ({ glob }) => glob);

    if (!isMap(document.contents)) {
      document.contents = document.createNode({ packages });
    } else if (document.has("packages")) {
      document.set("packages", packages);
    } else {
      document.contents.items.unshift(
        document.createPair("packages", packages),
      );
    }
  }

  const added = addWorkspaceSettings(document);

  if (workspaces.length === 0 && !added) {
    return;
  }

  await filesystem.write(pnpmWorkspaceFile, document.toString());
}
