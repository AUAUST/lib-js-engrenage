import { dirname } from "node:path";

import { findConfigFile } from "#foundation/config/operations/findConfigFile.ts";
import { importConfigFile } from "#foundation/config/operations/importConfigFile.ts";
import { createRecencyMap } from "#foundation/config/utils/createRecencyMap.ts";
import type { ConfigLoader } from "#foundation/config/apis";
import type {
  ConfigLoaderOptions,
  FoundConfig,
} from "#foundation/config/types";
import type { Directory, File } from "#types";

const cachedStarts = 1000;
const cachedConfigs = 100;

interface Location {
  root: Directory;
  file: File | undefined;
}

/**
 * Creates the loader of one tool's config: it climbs from a directory to the
 * nearest one holding the config or ending the climb, else keeps the directory
 * itself, and caches what it reads per root, concurrent loads sharing a read.
 *
 * @confined
 */
export function createConfigLoader<Missing>({
  createRootCheck,
  missing,
  ...lookup
}: ConfigLoaderOptions<Missing>): ConfigLoader<Missing> {
  const roots = createRecencyMap<Directory, Directory>(cachedStarts);

  const configs = createRecencyMap<Directory, Promise<FoundConfig<Missing>>>(
    cachedConfigs,
  );

  let refreshes = 0;

  /** @effectful */
  async function climb(start: Directory): Promise<Location> {
    const isRoot = createRootCheck(start);

    async function visit(directory: Directory): Promise<Location> {
      const file = await findConfigFile(directory, lookup);

      if (file !== undefined || (await isRoot(directory))) {
        return { root: directory, file };
      }

      const parent = dirname(directory);

      return parent === directory
        ? { root: start, file: undefined }
        : visit(parent);
    }

    return visit(start);
  }

  /** @effectful */
  async function read({ root, file }: Location): Promise<FoundConfig<Missing>> {
    return file === undefined
      ? {
          root,
          file,
          input: missing(root),
        }
      : {
          root,
          file,
          input: await importConfigFile(root, file),
        };
  }

  /** @effectful */
  async function readOnce(location: Location): Promise<FoundConfig<Missing>> {
    const { root } = location;
    const cached = configs.get(root);

    if (cached !== undefined) {
      return cached;
    }

    const reading = read(location);

    configs.set(root, reading);

    try {
      return await reading;
    } catch (error) {
      if (configs.get(root) === reading) {
        configs.delete(root);
      }

      throw error;
    }
  }

  /** @effectful */
  async function load(
    start: Directory,
    { searchParents = true }: { searchParents?: boolean } = {},
  ): Promise<FoundConfig<Missing>> {
    const known = searchParents ? roots.get(start) : start;
    const cached = known === undefined ? undefined : configs.get(known);

    if (cached !== undefined) {
      return cached;
    }

    const before = refreshes;

    const location = searchParents
      ? await climb(start)
      : { root: start, file: await findConfigFile(start, lookup) };

    if (before !== refreshes) {
      return load(start, { searchParents });
    }

    if (searchParents) {
      roots.set(start, location.root);
    }

    return readOnce(location);
  }

  /** @effectful */
  function refresh(root: Directory): void {
    refreshes += 1;

    roots.clear();
    configs.delete(root);
  }

  return { load, refresh };
}
