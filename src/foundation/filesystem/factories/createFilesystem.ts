import {
  glob as globFiles,
  mkdir,
  readdir,
  rm,
  rmdir,
  stat,
  writeFile,
} from "node:fs/promises";
import { dirname, matchesGlob } from "node:path";

import { freeze, iterable, toArray } from "@auaust/toolkit";
import {
  every,
  filter,
  flat,
  join,
  some,
  sort,
  map as toolkitMap,
  toReversed,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import {
  concat,
  map,
  some as toolkitSome,
  unique,
} from "@auaust/toolkit/iterable";
import { split, startsWith } from "@auaust/toolkit/string";

import { readTextFile } from "#foundation/filesystem/operations/readTextFile.ts";
import { createEntryLocator } from "#foundation/filesystem/utils/createEntryLocator.ts";
import { createGlobMatcher } from "#foundation/filesystem/utils/createGlobMatcher.ts";
import { isMissingError } from "#foundation/filesystem/utils/isMissingError.ts";
import { joinLocated } from "#foundation/filesystem/utils/joinLocated.ts";
import { relativeWithin } from "#foundation/filesystem/utils/relativeWithin.ts";
import { resolveWithin } from "#foundation/filesystem/utils/resolveWithin.ts";
import type { Filesystem } from "#foundation/filesystem/apis";
import type {
  Directory,
  File,
  Files,
  Glob,
  Globs,
  SyncResult,
  SyncResults,
} from "#types";

interface Backup {
  path: File;
  original: string | undefined;
}

async function restore({ path, original }: Backup) {
  if (original === undefined) {
    await rm(path, {
      force: true,
    });
  } else {
    await writeFile(path, original);
  }
}

type PathMatcher = (path: File) => boolean;

function isExcluded(file: File, excluded: PathMatcher): boolean {
  const segments = split(file, "/");

  return some(segments, (_, index) => {
    return excluded(join(segments.slice(0, index + 1), "/"));
  });
}

async function removeEmptyParents(root: Directory, file: File) {
  for (
    let directory = dirname(file);
    directory !== "." && directory !== "";
    directory = dirname(directory)
  ) {
    const path = resolveWithin(root, directory);

    try {
      const entries = await readdir(path);

      if (entries.length > 0) {
        return;
      }
    } catch (error) {
      if (isMissingError(error)) {
        return;
      }

      throw error;
    }

    await rmdir(path);
  }
}

async function readEntries(path: string) {
  try {
    return await readdir(path, { withFileTypes: true });
  } catch (error) {
    if (isMissingError(error)) {
      return [];
    }

    throw error;
  }
}

function isBelow(directory: File, file: File): boolean {
  return directory === "" || startsWith(file, `${directory}/`);
}

/**
 * Starts with nothing staged; each file is read from disk once, then served from
 * memory, so edits made outside it go unseen.
 */
export function createFilesystem(root: Directory): Filesystem {
  const contents = new Map<File, string | undefined>();
  const originals = new Map<File, string | undefined>();

  function locate(file: File): File {
    return relativeWithin(root, file);
  }

  async function readLocated(file: File): Promise<string | undefined> {
    if (!contents.has(file)) {
      const content = await readTextFile(resolveWithin(root, file));

      if (!contents.has(file)) {
        contents.set(file, content);
      }
    }

    return contents.get(file);
  }

  function read(file: File): Promise<string | undefined> {
    return readLocated(locate(file));
  }

  async function exists(file: File): Promise<boolean> {
    return (await read(file)) !== undefined;
  }

  function holdsStaged(directory: File): boolean {
    return toolkitSome(contents.entries(), ([file, content]) => {
      return content !== undefined && isBelow(directory, file);
    });
  }

  async function isDirectory(directory: Directory): Promise<boolean> {
    const located = locate(directory);

    if (holdsStaged(located)) {
      return true;
    }

    try {
      const stats = await stat(resolveWithin(root, directory));

      return stats.isDirectory();
    } catch (error) {
      if (isMissingError(error)) {
        return false;
      }

      throw error;
    }
  }

  async function stage(file: File, content: string | undefined) {
    const located = locate(file);

    const current = await readLocated(located);

    if (!originals.has(located)) {
      originals.set(located, current);
    }

    contents.set(located, content);

    if (originals.get(located) === content) {
      originals.delete(located);
    }
  }

  function write(file: File, content: string): Promise<void> {
    return stage(file, content);
  }

  function remove(file: File): Promise<void> {
    return stage(file, undefined);
  }

  function isPresent(file: File): boolean {
    return !contents.has(file) || contents.get(file) !== undefined;
  }

  // @debt `globFiles` also yields the directories `patterns` match, so `glob` returns them as files
  async function glob(
    patterns: Glob | Globs,
    options?: { exclude?: Globs },
  ): Promise<Files> {
    const globs = toArray(patterns);

    const excluded = createGlobMatcher(options?.exclude ?? []);

    const locateEntry = createEntryLocator(root);

    const found = map(
      await Array.fromAsync(
        globFiles(globs, {
          cwd: root,
          withFileTypes: true,
          // @debt `globFiles` skips this callback for the files a literal pattern names, so the results are matched against `exclude` a second time
          exclude: (entry) => excluded(locateEntry(entry)),
        }),
      ),
      locateEntry,
    );

    const created = iterable.filter(originals.keys(), (file) => {
      return some(globs, (pattern) => matchesGlob(file, pattern));
    });

    return filter(sort(toArray(unique(concat(found, created)))), (file) => {
      return isPresent(file) && !isExcluded(file, excluded);
    });
  }

  async function holdsOnDisk(
    directory: File,
    skipped: PathMatcher,
  ): Promise<boolean> {
    const entries = await readEntries(resolveWithin(root, directory));

    const kept = filter(
      toolkitMap(entries, (entry) => {
        return { entry, path: joinLocated(directory, entry.name) };
      }),
      ({ path }) => !skipped(path),
    );

    if (
      some(kept, ({ entry, path }) => {
        return !entry.isDirectory() && isPresent(path);
      })
    ) {
      return true;
    }

    for (const { entry, path } of kept) {
      if (entry.isDirectory() && (await holdsOnDisk(path, skipped))) {
        return true;
      }
    }

    return false;
  }

  async function hasFile(
    directory: Directory,
    options?: { skip?: Globs },
  ): Promise<boolean> {
    const located = locate(directory);

    const skipped = createGlobMatcher(options?.skip ?? []);

    const staged = toolkitSome(contents.entries(), ([file, content]) => {
      return (
        content !== undefined &&
        isListed(located, file, { skipped, recursive: true }) &&
        !skipped(file)
      );
    });

    return staged || holdsOnDisk(located, skipped);
  }

  async function listOnDisk(
    directory: File,
    { skipped, recursive }: { skipped: PathMatcher; recursive: boolean },
  ): Promise<Files> {
    const entries = await readEntries(resolveWithin(root, directory));

    const listed = await awaitAll(
      toolkitMap(entries, async (entry): Promise<Files> => {
        const path = joinLocated(directory, entry.name);

        if (skipped(path)) {
          return [];
        }

        if (!entry.isDirectory()) {
          return [path];
        }

        return recursive ? listOnDisk(path, { skipped, recursive }) : [];
      }),
    );

    return flat(listed);
  }

  function isListed(
    directory: File,
    file: File,
    { skipped, recursive }: { skipped: PathMatcher; recursive: boolean },
  ): boolean {
    if (!isBelow(directory, file)) {
      return false;
    }

    const nested = split(
      file.slice(directory === "" ? 0 : directory.length + 1),
      "/",
    ).slice(0, -1);

    if (!recursive) {
      return nested.length === 0;
    }

    return every(nested, (_, index) => {
      return !skipped(
        joinLocated(directory, join(nested.slice(0, index + 1), "/")),
      );
    });
  }

  async function list(
    directory: Directory,
    options?: { skip?: Globs; recursive?: boolean },
  ): Promise<Files> {
    const located = locate(directory);

    const listing = {
      skipped: createGlobMatcher(options?.skip ?? []),
      recursive: options?.recursive ?? true,
    };

    const found = await listOnDisk(located, listing);

    const staged = iterable.filter(contents.keys(), (file) => {
      return isListed(located, file, listing) && !listing.skipped(file);
    });

    return filter(sort(toArray(unique(concat(found, staged)))), isPresent);
  }

  function changes(): SyncResults {
    return toolkitMap(originals, ([file, original]): SyncResult => {
      return {
        file,
        status: contents.get(file) === undefined
          ? "deleted"
          : original === undefined
            ? "created"
            : "synced",
      };
    });
  }

  function discard(): SyncResults {
    const discarded = changes();

    for (const [file, original] of originals) {
      contents.set(file, original);
    }

    originals.clear();

    return discarded;
  }

  async function flush(): Promise<SyncResults> {
    const results: SyncResult[] = [];
    const backups: Backup[] = [];

    try {
      for (const result of changes()) {
        const path = resolveWithin(root, result.file);

        await mkdir(dirname(path), {
          recursive: true,
        });

        backups.push({
          path,
          original: await readTextFile(path),
        });

        const content = contents.get(result.file);

        if (content === undefined) {
          await rm(path, { force: true });
        } else {
          await writeFile(path, content);
        }

        results.push(result);
      }
    } catch (error) {
      for (const backup of toReversed(backups)) {
        await restore(backup);
      }

      throw error;
    }

    for (const { file, status } of results) {
      if (status === "deleted") {
        await removeEmptyParents(root, file);
      }
    }

    originals.clear();

    return results;
  }

  return freeze({
    read,
    exists,
    isDirectory,
    write,
    remove,
    glob,
    hasFile,
    list,
    changes,
    discard,
    flush,
  });
}
