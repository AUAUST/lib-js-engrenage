import { filter, filterMap } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { createGlobMatcher } from "#foundation/filesystem";
import type { FileLocation } from "#project/config/types";
import type { File } from "#types";

/**
 * Matches the files a location holds, existing or not: of `globs`, those none of
 * its `!` globs matches, whatever their order.
 */
export function createLocationMatcher(
  location: FileLocation,
): (file: File) => boolean {
  if ("file" in location) {
    return (file) => file === location.file;
  }

  if ("directory" in location) {
    return (file) => startsWith(file, `${location.directory}/`);
  }

  const isHeld = createGlobMatcher(
    filter(location.globs, (glob) => !startsWith(glob, "!")),
  );

  const isExcluded = createGlobMatcher(
    filterMap(location.globs, (glob) => {
      return startsWith(glob, "!") ? glob.slice(1) : undefined;
    }),
  );

  return (file) => {
    return isHeld(file) && !isExcluded(file);
  };
}
