import { randomUUID } from "node:crypto";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import type { File } from "#types/File.ts";

/**
 * Writes `content` to `path` through a rename, creating missing directories, so
 * a concurrent reader finds either the former content or the whole new one.
 */
export async function writeFileAtomically(
  path: File,
  content: string,
): Promise<void> {
  await mkdir(dirname(path), { recursive: true });

  const temporary = `${path}.${randomUUID()}`;

  try {
    await writeFile(temporary, content);

    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}
