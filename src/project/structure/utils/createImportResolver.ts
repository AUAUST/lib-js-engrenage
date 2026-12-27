import { extname, posix, relative } from "node:path";

import {
  assemble,
  filter,
  find,
  flatMap,
  join,
  map,
  toSorted,
} from "@auaust/toolkit/array";
import { memoize } from "@auaust/toolkit/function";
import { entries, getOwn, keys } from "@auaust/toolkit/object";
import { endsWith, includes, split, startsWith } from "@auaust/toolkit/string";

import { createScopeFinder } from "#batiment/scopes";
import { resolve, toPosixPath } from "#foundation/filesystem";
import type { Alias, ResolvedSpecifier } from "#batiment/structure";
import type { ScopeImports } from "#project/structure/types";
import type { Directory, File } from "#types";

const aliasPrefix = "#";
const scopePrefix = "@";
const selfSubpath = ".";

function matchPattern(key: string, specifier: string): string | undefined {
  const star = key.indexOf("*");

  if (star === -1) {
    return specifier === key ? "" : undefined;
  }

  const prefix = key.slice(0, star);
  const suffix = key.slice(star + 1);

  return startsWith(specifier, prefix) &&
    endsWith(specifier, suffix) &&
    specifier.length >= prefix.length + suffix.length
    ? specifier.slice(prefix.length, specifier.length - suffix.length)
    : undefined;
}

function listModuleCandidates(
  path: string,
  extensions: readonly string[],
): string[] {
  const extension = extname(path);
  const stem = path.slice(0, path.length - extension.length);

  return assemble(
    [path],
    map(extensions, (candidate) => {
      return `${path}${candidate}`;
    }),
    extension !== "" &&
      map(extensions, (candidate) => {
        return `${stem}${candidate}`;
      }),
    map(extensions, (candidate) => {
      return posix.join(path, `index${candidate}`);
    }),
  );
}

function comparePatternKeys(first: string, second: string): number {
  return (
    second.indexOf("*") - first.indexOf("*") || second.length - first.length
  );
}

function orderAliases(aliases: readonly Alias[]): readonly Alias[] {
  const exact = filter(aliases, ({ key }) => !includes(key, "*"));

  const patterns = toSorted(
    filter(aliases, ({ key }) => includes(key, "*")),
    (first, second) => comparePatternKeys(first.key, second.key),
  );

  return [...exact, ...patterns];
}

function isExported(
  exports: Readonly<Record<string, boolean>> | undefined,
  subpath: string,
): boolean {
  if (exports === undefined) {
    return true;
  }

  const exact = getOwn(exports, subpath);

  if (exact !== undefined) {
    return exact;
  }

  const [key] = toSorted(
    filter(keys(exports), (candidate) => {
      return (
        includes(candidate, "*") &&
        matchPattern(candidate, subpath) !== undefined
      );
    }),
    comparePatternKeys,
  );

  return key !== undefined && getOwn(exports, key) === true;
}

function packageNameOf(specifier: string): string {
  const segments = split(specifier, "/");

  return startsWith(specifier, scopePrefix)
    ? join(segments.slice(0, 2), "/")
    : (segments[0] ?? specifier);
}

/**
 * Resolves a relative or `#` alias specifier to the first module file its targets
 * give under `extensions`, else to its first expanded path.
 */
export function createImportResolver({
  root,
  scopes,
  extensions,
  isFile,
}: {
  root: Directory;
  scopes: Readonly<Record<string, ScopeImports>>;
  /**
   * Each tried appended to the expanded path, replacing its extension, or as
   * its directory's index.
   */
  extensions: readonly string[];
  isFile(file: File): boolean;
}): (specifier: string, from: File) => ResolvedSpecifier | undefined {
  const findScope = createScopeFinder(keys(scopes));

  const owners = new Map(
    flatMap(entries(scopes), ([dir, { packageName }]) => {
      return packageName === undefined ? [] : [[packageName, dir] as const];
    }),
  );

  const ordered = new Map(
    map(entries(scopes), ([dir, { aliases }]) => {
      return [dir, orderAliases(aliases)] as const;
    }),
  );

  const classify = memoize(
    (scope: Directory, specifier: string): readonly ResolvedSpecifier[] => {
      const imports = getOwn(scopes, scope);

      const aliases = ordered.get(scope) ?? [];

      for (const { key } of aliases) {
        const captured = matchPattern(key, specifier);

        if (captured !== undefined) {
          return map(
            filter(aliases, (alias) => alias.key === key),
            (alias) => {
              const path = posix.join(
                scope,
                alias.target.replace("*", () => captured),
              );

              return {
                kind: "alias",
                path,
                alias,
                expanded: path,
              } satisfies ResolvedSpecifier;
            },
          );
        }
      }

      if (startsWith(specifier, aliasPrefix)) {
        return [];
      }

      const name = packageNameOf(specifier);
      const subpath = `${selfSubpath}${specifier.slice(name.length)}`;

      if (name === imports?.packageName) {
        return [
          {
            kind: "self",
            subpath,
          },
        ];
      }

      const owner = owners.get(name);

      if (owner !== undefined) {
        return [
          {
            kind: "scope",
            scope: owner,
            subpath,
            exported: isExported(getOwn(scopes, owner)?.exports, subpath),
          },
        ];
      }

      return [
        {
          kind: "package",
          name: startsWith(specifier, "node:") ? specifier : name,
        },
      ];
    },
    (scope, specifier) => `${scope}\0${specifier}`,
  );

  const expandRelative = memoize(
    (directory: string, specifier: string): ResolvedSpecifier => {
      return {
        kind: "relative",
        path: posix.join(directory, specifier),
      };
    },
    (directory, specifier) => `${directory}\0${specifier}`,
  );

  function toModuleFile(
    resolved: ResolvedSpecifier,
  ): ResolvedSpecifier | undefined {
    if (resolved.kind !== "relative" && resolved.kind !== "alias") {
      return;
    }

    const path = find(listModuleCandidates(resolved.path, extensions), isFile);

    return path === undefined ? undefined : { ...resolved, path };
  }

  return function resolveImport(specifier, from) {
    const file = toPosixPath(relative(root, resolve(root, from)));

    const candidates = startsWith(specifier, ".")
      ? [expandRelative(posix.dirname(file), specifier)]
      : classify(findScope(file), specifier);

    for (const candidate of candidates) {
      const found = toModuleFile(candidate);

      if (found !== undefined) {
        return found;
      }
    }

    return candidates[0];
  };
}
