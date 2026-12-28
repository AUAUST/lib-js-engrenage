import { find, map } from "@auaust/toolkit/array";
import { endsWith } from "@auaust/toolkit/string";

import { loadMetalbrain } from "#tools/metalbrain/package";
import type { FileLocation } from "#project/config";
import type { Directory } from "#types";

/**
 * Where metalbrain keeps the files it lists as `name`.
 *
 * @throws {Error} The declared package is not installed or lists none so named.
 */
export async function locateMetalbrainFile(
  root: Directory,
  name: string,
): Promise<FileLocation> {
  const { listFiles } = await loadMetalbrain(root, ["listFiles"]);

  const listed = find(await listFiles(), (file) => file.name === name);

  if (listed === undefined) {
    throw new Error(
      `The metalbrain package installed in ${root} keeps no "${name}" files: update it`,
    );
  }

  const [path, ...others] = listed.globs;

  if (path !== undefined && others.length === 0 && endsWith(path, "/")) {
    return { directory: path.slice(0, -1) };
  }

  return {
    globs: map(listed.globs, (glob) => {
      return endsWith(glob, "/") ? `${glob}**` : glob;
    }),
  };
}
