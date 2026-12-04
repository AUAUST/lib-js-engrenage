import { readFile } from "node:fs/promises";

import { isMissingError } from "#foundation/filesystem/utils/isMissingError.ts";
import type { File } from "#types/File.ts";

/**
 * The file's UTF-8 content; `undefined` when it or a parent directory is missing.
 */
export async function readTextFile(path: File): Promise<string | undefined> {
  try {
    return await readFile(path, "utf-8");
  } catch (error) {
    if (isMissingError(error)) {
      return;
    }

    throw error;
  }
}
