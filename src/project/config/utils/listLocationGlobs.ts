import type { FileLocation } from "#project/config/types/FileLocation.ts";
import type { Globs } from "#types/Globs.ts";

export function listLocationGlobs(location: FileLocation): Globs {
  if ("globs" in location) {
    return location.globs;
  }

  return "file" in location ? [location.file] : [`${location.directory}/**`];
}
