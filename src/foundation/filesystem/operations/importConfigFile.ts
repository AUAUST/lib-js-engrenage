import { pathToFileURL } from "node:url";

import { loadConfig } from "c12";

import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

let importCount = 0;

async function importNatively(id: string): Promise<unknown> {
  const url = pathToFileURL(id);

  url.search = `_${importCount++}`;

  try {
    return await import(url.href);
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : String(cause);

    throw new Error(
      `Cannot import ${id}: ${message}. Config files load with Node's type stripping: erasable TypeScript only, with explicit extensions on relative imports.`,
      { cause },
    );
  }
}

/**
 * Loads the config file through c12 without rc files, `package.json`, dotenv or
 * `extends`, importing it afresh on each call so edits take effect.
 *
 * @throws When the file fails to import, explaining what Node's type
 * stripping accepts.
 */
export async function importConfigFile(directory: Directory, configFile: File) {
  return loadConfig({
    cwd: directory,
    configFile,
    rcFile: false,
    globalRc: false,
    packageJson: false,
    dotenv: false,
    envName: false,
    extend: false,
    giget: false,
    import: importNatively,
  });
}
