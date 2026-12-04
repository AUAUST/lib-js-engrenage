import type { FileLocation } from "#project/config/types";
import type { Globs } from "#types";

export function listLocationGlobs(location: FileLocation): Globs {
  if ("globs" in location) {
    return location.globs;
  }

  return "file" in location ? [location.file] : [`${location.directory}/**`];
}
