import { braceExpand } from "minimatch";

import { isString } from "@auaust/toolkit";
import { every, filter, flatMap, map, some } from "@auaust/toolkit/array";
import { endsWith, startsWith } from "@auaust/toolkit/string";

import { defaultLintedFiles } from "#tools/eslint/constants";
import type { Config } from "#tools/eslint/types";
import type { Glob } from "#types";

/**
 * The patterns ESLint lints no file for by themselves.
 */
const universalPattern = /^\*$|^!|\/\*{1,2}$/u;
const literalEnding = /[^\\/*?()[\]|]*$/u;

/**
 * The endings of the names `glob` matches, an empty one standing for any name.
 */
function listGlobEndings(glob: Glob): readonly string[] {
  return startsWith(glob, "!")
    ? [""]
    : map(braceExpand(glob), (pattern) => {
        return literalEnding.exec(pattern)?.[0] ?? "";
      });
}

/**
 * The endings of the names ending as both `left` and `right` allow.
 */
function intersectEndings(
  left: readonly string[],
  right: readonly string[],
): readonly string[] {
  return flatMap(left, (ending) => {
    return flatMap(right, (other) => {
      if (endsWith(ending, other)) {
        return [ending];
      }

      return endsWith(other, ending) ? [other] : [];
    });
  });
}

/**
 * The endings of the names matching all `patterns`, none where ESLint lints
 * no file for them alone.
 */
function listEntryEndings(patterns: readonly Glob[]): readonly string[] {
  if (every(patterns, (pattern) => universalPattern.test(pattern))) {
    return [];
  }

  let endings: readonly string[] = [""];

  for (const pattern of patterns) {
    endings = intersectEndings(endings, listGlobEndings(pattern));
  }

  return endings;
}

/**
 * The endings of the names of every file ESLint lints under `configs`, none
 * holding another; an empty one stands for any name.
 */
export function listFileEndings(configs: readonly Config[]): string[] {
  const files = flatMap(
    [{ files: defaultLintedFiles }, ...configs],
    (config) => {
      return config.files ?? [];
    },
  );

  const endings = new Set(
    flatMap(files, (entry) => {
      return listEntryEndings(isString(entry) ? [entry] : entry);
    }),
  );

  return filter([...endings], (ending) => {
    return !some([...endings], (other) => {
      return other !== ending && endsWith(ending, other);
    });
  });
}
