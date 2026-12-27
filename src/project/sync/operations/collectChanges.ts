import { flat, map as toolkitMap } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { flatMap } from "@auaust/toolkit/iterable";

import { formatChanges } from "#project/sync/operations/formatChanges.ts";
import type { LoadedConfig } from "#project/config";
import type { SyncResult, SyncResults } from "#types";

export async function collectChanges(
  config: LoadedConfig,
  { check }: { check: boolean },
): Promise<SyncResults> {
  const filesystems = await formatChanges(config);

  if (!check) {
    return flat(
      await awaitAll(
        toolkitMap(filesystems, (filesystem) => {
          return filesystem.flush();
        }),
      ),
    );
  }

  return toolkitMap(
    flatMap(filesystems, (filesystem) => filesystem.discard()),
    ({ file }): SyncResult => {
      return {
        file,
        status: "outdated",
      };
    },
  );
}
