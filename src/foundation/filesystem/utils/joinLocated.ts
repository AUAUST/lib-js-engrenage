import type { File } from "#types";

/**
 * `name` under a root-relative directory, `""` standing for the root.
 */
export function joinLocated(directory: File, name: string): File {
  return directory === "" ? name : `${directory}/${name}`;
}
