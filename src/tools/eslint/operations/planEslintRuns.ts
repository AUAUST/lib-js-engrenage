import { posix } from "node:path";

import {
  createGlobMatcher,
  isWithin,
  toPosixPath,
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

    if (arg.startsWith("-")) {
      const takesValue = eslintValueOptions.some((option) => option === arg);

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

      return listed.filter((file) => !isIgnored(file));
    }

    if (await filesystem.exists(path)) {
      return [path];
    }

    const matched = await filesystem.glob(path, { exclude: ignored });

    const directories = await Promise.all(
      matched.map((match) => filesystem.isDirectory(match)),
    );

    return matched.filter((_, index) => !directories[index]);
  }

  const files = new Set<File>();

  const unmatched: string[] = [];

  for (const operand of operands) {
    const path = posix.normalize(toPosixPath(operand));

    const matched = isWithin(root, path) ? await expand(path) : [];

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

    const group = groups.get(tsconfig) ?? [];

    group.push(file);

    groups.set(tsconfig, group);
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
    ...trees
      .filter((glob) => glob.endsWith(treeSuffix))
      .map((glob) => glob.slice(0, -treeSuffix.length)),
  ];

  const [{ files, unmatched }, findTsconfig] = await Promise.all([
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

  return groups.map((group) => {
    return [...options, "--", ...group];
  });
}
