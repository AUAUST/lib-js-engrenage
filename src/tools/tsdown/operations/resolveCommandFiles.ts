import { posix } from "node:path";

import { mapValues } from "@auaust/toolkit/object";

import { resolveBinExecutables, type ResolvedBin } from "#project/environments";
import { builtExtension } from "#tools/tsdown/constants";
import type { ResolvedRoles } from "#batiment/roles";
import type { Filesystem } from "#foundation/filesystem";

export async function resolveCommandFiles(
  config: {
    bin: ResolvedBin;
    roles: ResolvedRoles;
    filesystem: Filesystem;
  },
  outDir: string,
): Promise<Record<string, string>> {
  return mapValues(await resolveBinExecutables(config), ({ stem }) => {
    return `./${posix.join(outDir, `${stem}${builtExtension}`)}`;
  });
}
