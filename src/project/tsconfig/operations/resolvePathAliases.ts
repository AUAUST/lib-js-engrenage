import { glob as globFiles, stat } from "node:fs/promises";
import { relative } from "node:path";

import { iterable } from "@auaust/toolkit";
import { filter, flat, map, sort } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries } from "@auaust/toolkit/object";
import { endsWith, includes, split } from "@auaust/toolkit/string";

import { resolve, toPosixPath } from "#foundation/filesystem";
import { isPackageAlias } from "#project/tsconfig/utils/isPackageAlias.ts";
import type { PathAlias, PathAliases, Paths } from "#project/tsconfig/types";
import type { Directory, PackageName } from "#types";

function toEntryName(
  packageName: PackageName,
  alias: string,
  isDirectoryEntry: boolean,
): string {
  const publicName = alias === packageName
    ? "index"
    : alias.slice(packageName.length + 1);

  return isDirectoryEntry ? `${publicName}/index` : publicName;
}

function countWildcards(pattern: string): number {
  return split(pattern, "*").length - 1;
}

function assertWildcards(alias: string, targets: readonly string[]) {
  const counts = iterable.map([alias, ...targets], countWildcards);

  if (!iterable.every(counts, (count) => count === 1)) {
    throw new Error(
      `Alias '${alias}' and each of its targets need exactly one '*'`,
    );
  }
}

/**
 * The files `pattern` matches below `root`, sorted, each with the part of its
 * path the pattern's `*` stands for, empty without one.
 */
async function listMatches(
  pattern: string,
  root: Directory,
): Promise<{ path: string; captured: string }[]> {
  const matches = await Array.fromAsync(globFiles(pattern, { cwd: root }));

  const isFile = await awaitAll(
    map(matches, async (match) => {
      const stats = await stat(resolve(root, match));

      return stats.isFile();
    }),
  );

  const files = sort(filter(matches, (_, index) => isFile[index]));

  const [prefix = "", suffix] = split(pattern, "*");

  return map(files, (file) => {
    const path = toPosixPath(file);

    return {
      path,
      captured: suffix === undefined
        ? ""
        : path.slice(prefix.length, path.length - suffix.length),
    };
  });
}

/**
 * The alias each file matching `targets` gets from the `paths` key `key`, with
 * the entry it stands for.
 */
async function expandAlias(
  packageName: PackageName,
  key: string,
  targets: readonly string[],
  root: Directory,
): Promise<{ alias: string; entry: PathAlias }[]> {
  if (targets.length === 0) {
    throw new Error(`Alias '${key}' has no configured paths`);
  }

  const isPattern = includes(key, "*");

  if (isPattern) {
    assertWildcards(key, targets);
  }

  const expanded = await awaitAll(
    map(targets, async (target) => {
      const pattern = toPosixPath(relative(root, resolve(root, target)));

      const isDirectoryEntry = isPattern && endsWith(pattern, "*/index.ts");

      return map(await listMatches(pattern, root), ({ path, captured }) => {
        const alias = isPattern ? key.replace("*", () => captured) : key;

        return {
          alias,
          entry: {
            name: toEntryName(packageName, alias, isDirectoryEntry),
            path,
          },
        };
      });
    }),
  );

  const aliases = flat(expanded);

  if (!isPattern && aliases.length === 0) {
    throw new Error(`Alias '${key}' does not resolve to a file`);
  }

  return aliases;
}

/**
 * Expands each `paths` entry naming `packageName` or one of its subpaths
 * into one alias per file its targets match on disk, from `root`, ignoring
 * the other entries.
 *
 * @throws {Error} An entry has no target, a wildcard entry or one of its targets
 * holds other than exactly one `*`, an exact entry matches no file, or two files
 * claim the same specifier or entry name.
 */
export async function resolvePathAliases(
  packageName: PackageName,
  paths: Paths,
  root: Directory | URL,
): Promise<PathAliases> {
  const rootPath = resolve(root);

  const aliases = new Map<string, PathAlias>();
  const entryPaths = new Map<string, string>();

  for (const [key, targets] of entries(paths)) {
    if (!isPackageAlias(packageName, key)) {
      continue;
    }

    const expanded = await expandAlias(packageName, key, targets, rootPath);

    for (const { alias, entry } of expanded) {
      const { name, path } = entry;

      const previousAlias = aliases.get(alias);

      if (previousAlias) {
        throw new Error(
          `Alias conflict for '${alias}': '${previousAlias.path}' and '${path}'`,
        );
      }

      const previousEntryPath = entryPaths.get(name);

      if (previousEntryPath) {
        throw new Error(
          `Entrypoint conflict for '${name}': '${previousEntryPath}' and '${path}'`,
        );
      }

      entryPaths.set(name, path);

      aliases.set(alias, entry);
    }
  }

  return [...aliases.values()];
}
