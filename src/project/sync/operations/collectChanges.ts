import { flat, toArray } from "@auaust/toolkit/array";
import { flatMap, map } from "@auaust/toolkit/iterable";

import { formatChanges } from "#project/sync/operations/formatChanges.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { SyncResult } from "#types/SyncResult.ts";
import type { SyncResults } from "#types/SyncResults.ts";

export async function collectChanges(
  config: LoadedConfig,
  { check }: { check: boolean },
): Promise<SyncResults> {
  const filesystems = await formatChanges(config);

  if (!check) {
    return flat(
      await Promise.all(filesystems.map((filesystem) => filesystem.flush())),
    );
  }

  return toArray(
    map(
      flatMap(filesystems, (filesystem) => filesystem.discard()),
      ({ file }): SyncResult => {
        return {
          file,
          status: "outdated",
        };
      },
    ),
  );
}
