import { join } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import {
  pathExists,
  readTextFile,
  relativeWithin,
  resolveWithin,
} from "#foundation/filesystem";
import { getOptionsEnd } from "#foundation/processes";
import { quoteShellWord } from "#foundation/shell";
import { parseSuppressions } from "#tools/eslint/utils/parseSuppressions.ts";
import type { LoadedConfig } from "#project/config";

const staleAdvice = /^There are suppressions left .*--prune-suppressions.*$/mu;

/**
 * Replaces, in the `output` of an ESLint run on `args`, the advice ESLint gives
 * on suppressions nothing needs anymore with the `engrenage` command pruning
 * them, on the suppressed files the run linted.
 */
export async function adviseOnStaleSuppressions(
  config: LoadedConfig,
  args: readonly string[],
  output: string,
): Promise<string> {
  if (!staleAdvice.test(output)) {
    return output;
  }

  const { root } = config.context;

  const resources = await config.resolve("resources");

  const path = resources.path("eslint-suppressions.json");

  const file = relativeWithin(root, path);

  const linted = new Set(args.slice(getOptionsEnd(args) + 1));

  const suppressed: string[] = [];

  const suppressions = parseSuppressions(await readTextFile(path), file);

  for (const source of keys(suppressions)) {
    const named = linted.size === 0 || linted.has(source);

    if (named && (await pathExists(resolveWithin(root, source)))) {
      suppressed.push(quoteShellWord(source));
    }
  }

  return output.replace(staleAdvice, () => {
    return `${file} suppresses violations that no longer occur. Prune them, and the entries of files moved or deleted since, with \`pnpm engrenage eslint:fix ${join(suppressed, " ")}\`.`;
  });
}
