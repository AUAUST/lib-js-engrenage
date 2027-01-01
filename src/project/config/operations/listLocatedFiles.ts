import { filter, filterMap } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import type { FileLocation, LoadedConfig } from "#project/config/types";
import type { Files } from "#types";

/**
 * The existing files a location holds, those `createLocationMatcher` matches.
 */
export async function listLocatedFiles(
  { context: { filesystem } }: LoadedConfig,
  location: FileLocation,
): Promise<Files> {
  if ("file" in location) {
    return (await filesystem.exists(location.file)) ? [location.file] : [];
  }

  if ("directory" in location) {
    return filesystem.list(location.directory);
  }

  return filesystem.glob(
    filter(location.globs, (glob) => !startsWith(glob, "!")),
    {
      exclude: filterMap(location.globs, (glob) => {
        return startsWith(glob, "!") ? glob.slice(1) : undefined;
      }),
    },
  );
}
