import { readlink } from "node:fs/promises";

import { isMissingError } from "#foundation/filesystem";
import { hasErrorCode } from "#foundation/thrown";

/**
 * The raw target of the symlink at `path`, `undefined` when the path
 * holds no symlink.
 */
export async function readSymlinkTarget(
  path: string,
): Promise<string | undefined> {
  try {
    return await readlink(path);
  } catch (error) {
    if (isMissingError(error) || hasErrorCode(error, "EINVAL")) {
      return;
    }

    throw error;
  }
}
