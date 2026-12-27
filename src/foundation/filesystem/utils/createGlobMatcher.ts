import { matchesGlob } from "node:path";

import { join, some } from "@auaust/toolkit/array";
import {
  endsWith,
  escapeRegExp,
  includes,
  split,
  startsWith,
} from "@auaust/toolkit/string";

import {
  escapedBackslash,
  globCharacters,
} from "#foundation/filesystem/constants";
import type { File, Glob, Globs } from "#types";

const treeSuffix = "/**";

const globSyntax = new RegExp(`[${escapeRegExp(globCharacters)}]`, "u");

const nonNormalSegment = /\/\/|(?:^|\/)\.{1,2}(?:\/|$)/u;

function isLiteralPath(path: File): boolean {
  return path !== "" && !nonNormalSegment.test(path);
}

function readClass(glob: Glob, index: number): string | undefined {
  if (startsWith(glob, escapedBackslash, index)) {
    return "\\";
  }

  const character = glob[index + 1];

  return character !== undefined &&
    character !== "\\" &&
    includes(globCharacters, character) &&
    glob[index + 2] === "]"
    ? character
    : undefined;
}

/**
 * The path `glob` names when its only glob syntax is the one-character classes
 * `escapeGlob` writes, otherwise `undefined`.
 */
function readLiteral(glob: Glob): File | undefined {
  if (!globSyntax.test(glob)) {
    return isLiteralPath(glob) ? glob : undefined;
  }

  let path = "";

  for (let index = 0; index < glob.length; index++) {
    const character = glob[index] ?? "";

    if (!includes(globCharacters, character)) {
      path += character;
    } else if (character === "[") {
      const escaped = readClass(glob, index);

      if (escaped === undefined) {
        return;
      }

      path += escaped;
      index += escaped === "\\" ? escapedBackslash.length - 1 : 2;
    } else {
      return;
    }
  }

  return isLiteralPath(path) ? path : undefined;
}

function isTreeSegment(segment: string): boolean {
  return segment !== "" && !startsWith(segment, ".");
}

/**
 * Matches a normalized relative path as `matchesGlob` with any of `globs` would,
 * looking literal globs and literal `<directory>/**` globs up in sets instead.
 */
export function createGlobMatcher(globs: Globs): (path: File) => boolean {
  const exact = new Set<string>();
  const trees = new Set<string>();
  const patterns: Glob[] = [];

  for (const glob of globs) {
    const tree = endsWith(glob, treeSuffix)
      ? readLiteral(glob.slice(0, -treeSuffix.length))
      : undefined;

    const literal = tree === undefined ? readLiteral(glob) : undefined;

    if (tree !== undefined) {
      trees.add(tree);
    } else if (literal === undefined) {
      patterns.push(glob);
    } else {
      exact.add(literal);
    }
  }

  function inTree(path: File): boolean {
    if (trees.size === 0) {
      return false;
    }

    const segments = split(path, "/");

    for (let index = segments.length - 1; index > 0; index--) {
      if (!isTreeSegment(segments[index] ?? "")) {
        return false;
      }

      if (trees.has(join(segments.slice(0, index), "/"))) {
        return true;
      }
    }

    return false;
  }

  // @debt the globs with glob syntax are recompiled by `matchesGlob` for each path, since Node exposes no compiled form with its matching options
  return function matches(path: File): boolean {
    return (
      exact.has(path) ||
      inTree(path) ||
      some(patterns, (pattern) => matchesGlob(path, pattern))
    );
  };
}
