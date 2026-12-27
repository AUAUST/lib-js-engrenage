import { filter, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { getOrSet } from "@auaust/toolkit/maplike";
import { endsWith, startsWith } from "@auaust/toolkit/string";

import {
  createGlobMatcher,
  isWithin,
  relativeWithin,
} from "#foundation/filesystem";
import { ensureAnyOf, getOptionsEnd, hasOption } from "#foundation/processes";
import { createEnvironmentTsconfigFinder } from "#project/environments";
import {
  eslintDefaultIgnores,
  eslintRunWideOptions,
  eslintValueOptions,
} from "#tools/eslint/constants";
import { listLintIgnoredGlobs } from "#tools/eslint/operations/listLintIgnoredGlobs.ts";
import type { LoadedConfig } from "#project/config";
import type { File, Files, Globs } from "#types";

const treeSuffix = "/**";

function splitOperands(args: readonly string[]): {
  options: string[];
  operands: string[];
} {
  const end = getOptionsEnd(args);

  const options: string[] = [];

  const operands: string[] = [];

  let index = 0;

  while (index < end) {
    const arg = args[index] ?? "";

    if (startsWith(arg, "-")) {
      const takesValue = some(eslintValueOptions, (option) => option === arg);

      options.push(...args.slice(index, takesValue ? index + 2 : index + 1));

      index += takesValue ? 2 : 1;
    } else {
      operands.push(arg);

      index += 1;
    }
  }

  return { options, operands: [...operands, ...args.slice(end + 1)] };
}

async function expandOperands(
  config: LoadedConfig,
  operands: readonly string[],
  ignored: Globs,
): Promise<{ files: Files; unmatched: readonly string[] }> {
  const { filesystem, root } = config.context;

  const isIgnored = createGlobMatcher(ignored);

  async function expand(path: string): Promise<Files> {
    if (await filesystem.isDirectory(path)) {
      const listed = await filesystem.list(path, { skip: ignored });

      return filter(listed, (file) => !isIgnored(file));
    }

    if (await filesystem.exists(path)) {
      return [path];
    }

    const matched = await filesystem.glob(path, { exclude: ignored });

    const directories = await awaitAll(
      map(matched, (match) => filesystem.isDirectory(match)),
    );

    return filter(matched, (_, index) => !directories[index]);
  }

  const files = new Set<File>();

  const unmatched: string[] = [];

  for (const operand of operands) {
    const matched = isWithin(root, operand)
      ? await expand(relativeWithin(root, operand) || ".")
      : [];

    if (matched.length === 0) {
      unmatched.push(operand);
    }

    for (const file of matched) {
      files.add(file);
    }
  }

  return { files: [...files], unmatched };
}

function groupByTsconfig(
  files: Files,
  findTsconfig: (file: File) => File | undefined,
): Files[] {
  const groups = new Map<File | undefined, File[]>();

  for (const file of files) {
    const tsconfig = findTsconfig(file);

    const group = getOrSet(groups, tsconfig, () => []);

    group.push(file);
  }

  const outside = groups.get(undefined);

  groups.delete(undefined);

  return outside === undefined
    ? [...groups.values()]
    : [...groups.values(), outside];
}

/**
 * The arguments of each ESLint run linting the files `args` name, or the whole
 * project: one run per environment tsconfig holding some, then one for the others
 * and one for operands matching no file; a single run when `args` set an option
 * spanning the whole run.
 */
export async function planEslintRuns(
  config: LoadedConfig,
  args: readonly string[],
): Promise<string[][]> {
  if (hasOption(args, eslintRunWideOptions)) {
    return [[...args]];
  }

  const { options, operands } = splitOperands(args);

  ensureAnyOf(
    options,
    ["--warn-ignored", "--no-warn-ignored"],
    "--no-warn-ignored",
  );

  const git = await config.resolve("git");

  // @debt mirrors the paths ESLint's traversal skips, from engrenage's ignores, which hold no ignore the project's own config adds or a disabled `ignore` option drops
  const trees = [
    ...eslintDefaultIgnores,
    ...(await git.ignored),
    ...(await listLintIgnoredGlobs(config)),
  ];

  // @debt `<directory>/**` misses the directory's dot entries under glob matching, so each tree's directory is skipped whole as well
  const ignored = [
    ...trees,
    ...map(
      filter(trees, (glob) => {
        return endsWith(glob, treeSuffix);
      }),
      (glob) => {
        return glob.slice(0, -treeSuffix.length);
      },
    ),
  ];

  const [{ files, unmatched }, findTsconfig] = await awaitAll([
    expandOperands(config, operands.length === 0 ? ["."] : operands, ignored),
    createEnvironmentTsconfigFinder(config),
  ]);

  const groups: (readonly string[])[] = groupByTsconfig(files, findTsconfig);

  if (unmatched.length > 0) {
    groups.push(unmatched);
  }

  if (groups.length === 0) {
    return [[...args]];
  }

  return map(groups, (group) => {
    return [...options, "--", ...group];
  });
}
