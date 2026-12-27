import { posix } from "node:path";

import { filter } from "@auaust/toolkit/array";
import { endsWith, includes, startsWith } from "@auaust/toolkit/string";

import type { Alias } from "#batiment/structure/types";

function findModuleExtension(
  path: string,
  extensions: readonly string[],
): string | undefined {
  let found: string | undefined;

  for (const extension of extensions) {
    if (
      endsWith(path, extension) &&
      (found === undefined || extension.length > found.length)
    ) {
      found = extension;
    }
  }

  return found;
}

function matchTarget(key: string, target: string, path: string) {
  const star = target.indexOf("*");
  const keyStar = key.indexOf("*");

  if (star === -1 || keyStar === -1) {
    return star === -1 && keyStar === -1 && target === path ? key : undefined;
  }

  const prefix = target.slice(0, star);
  const suffix = target.slice(star + 1);

  if (
    startsWith(path, prefix) &&
    endsWith(path, suffix) &&
    path.length >= prefix.length + suffix.length
  ) {
    return key.replace("*", () => {
      return path.slice(prefix.length, path.length - suffix.length);
    });
  }
}

/**
 * The first exact alias key targeting `path`, else the first pattern key, its
 * `*` filled in; a target with one of the module `extensions` matches the
 * module under any of them.
 */
export function getAliasSpecifier(
  aliases: readonly Alias[],
  path: string,
  extensions: readonly string[],
) {
  const pathExtension = findModuleExtension(path, extensions);

  const ordered = [
    ...filter(aliases, ({ key }) => !includes(key, "*")),
    ...filter(aliases, ({ key }) => includes(key, "*")),
  ];

  for (const { key, target } of ordered) {
    const normalized = posix.normalize(target);

    const targetExtension = findModuleExtension(normalized, extensions);

    const named = pathExtension === undefined || targetExtension === undefined
      ? path
      : `${path.slice(0, -pathExtension.length)}${targetExtension}`;

    const specifier = matchTarget(key, normalized, named);

    if (specifier !== undefined) {
      return specifier;
    }
  }
}
