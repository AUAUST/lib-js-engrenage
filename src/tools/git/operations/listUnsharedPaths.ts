import { lstat } from "node:fs/promises";
import { join } from "node:path";

import { filter } from "@auaust/toolkit/array";

import { isMissingError, pathExists } from "#foundation/filesystem";
import { spawnProcess } from "#foundation/processes";
import { gitDirectory } from "#tools/git/constants";
import { locateRepositoryRoot } from "#tools/git/operations/locateRepositoryRoot.ts";
import { runGit } from "#tools/git/operations/runGit.ts";
import { createIgnoreMatcher } from "#tools/git/utils/createIgnoreMatcher.ts";
import { normalizeInnerPath } from "#tools/git/utils/normalizeInnerPath.ts";
import type { Directory, Globs } from "#types";

function splitNul(output: string): string[] {
  return output.split("\0").filter((entry) => entry !== "");
}

async function isSymbolicLink(path: string): Promise<boolean> {
  try {
    const stats = await lstat(path);

    return stats.isSymbolicLink();
  } catch (error) {
    if (isMissingError(error)) {
      return false;
    }

    throw error;
  }
}

/**
 * The part of `path` the repository of `root` decides on: up to its first symbolic
 * link or nested repository, past which git reads no path.
 */
async function cutAtBoundary(root: Directory, path: string): Promise<string> {
  const segments = path.split("/");

  for (let count = 1; count < segments.length; count++) {
    const prefix = segments.slice(0, count).join("/");

    const located = join(root, prefix);

    if (
      (await isSymbolicLink(located)) ||
      (await pathExists(join(located, gitDirectory)))
    ) {
      return prefix;
    }
  }

  return path;
}

/**
 * Those of `paths` git ignores, a missing one also as `<path>/` when git would
 * ignore a directory of its name.
 */
async function listIgnored(
  root: Directory,
  paths: readonly string[],
): Promise<ReadonlySet<string>> {
  const forms = await Promise.all(
    paths.map(async (path) => {
      return path.endsWith("/") || (await pathExists(join(root, path)))
        ? [path]
        : [path, `${path}/`];
    }),
  );

  const { status, stdout, stderr, error } = await spawnProcess(
    "git",
    ["check-ignore", "-z", "--stdin"],
    { cwd: root, input: forms.flat().join("\0") },
  );

  if (error !== undefined) {
    throw new Error("Cannot run git", { cause: error });
  }

  if (status !== 0 && status !== 1) {
    throw new Error(`git check-ignore failed: ${stderr.trim()}`);
  }

  return new Set(splitNul(stdout));
}

/**
 * Those of `paths`, relative to `root`, that a checkout of the repository may
 * lack whether or not they exist in this one, as given: a path outside `root`,
 * any absolute one included, and each path git does not track that its ignore
 * rules or the .gitignore `patterns` match. Outside a repository, only `patterns`
 * tell which paths inside `root` it lacks.
 *
 * @throws {Error} When git fails.
 */
export async function listUnsharedPaths(
  root: Directory,
  paths: readonly string[],
  patterns: Globs,
): Promise<readonly string[]> {
  const unshared = new Set<string>();

  const inside = new Map<string, string>();

  for (const path of paths) {
    const normal = normalizeInnerPath(path);

    if (normal === undefined) {
      unshared.add(path);
    } else if (normal !== "." && normal !== "./") {
      inside.set(path, await cutAtBoundary(root, normal));
    }
  }

  if (inside.size > 0) {
    const decided = [...new Set(inside.values())];

    const repository = await locateRepositoryRoot(root);

    const tracked = repository === undefined
      ? []
      : splitNul(
          await runGit(root, [
            "--literal-pathspecs",
            "ls-files",
            "-z",
            "--",
            ...decided,
          ]),
        );

    const ignored = repository === undefined
      ? new Set<string>()
      : await listIgnored(root, decided);

    const matchesPattern = createIgnoreMatcher(patterns);

    for (const [path, located] of inside) {
      const directory = located.endsWith("/") ? located : `${located}/`;

      const isTracked = tracked.some((file) => {
        return file === located || file.startsWith(directory);
      });

      if (
        !isTracked &&
        (ignored.has(located) ||
          ignored.has(directory) ||
          matchesPattern(located))
      ) {
        unshared.add(path);
      }
    }
  }

  return filter(paths, (path) => unshared.has(path));
}
