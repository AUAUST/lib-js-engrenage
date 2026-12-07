import { extname, posix, relative } from "node:path";

import { assemble, toSorted } from "@auaust/toolkit/array";
import { memoize } from "@auaust/toolkit/function";
import { entries, getOwn, keys } from "@auaust/toolkit/object";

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

  return specifier.startsWith(prefix) &&
    specifier.endsWith(suffix) &&
    specifier.length >= prefix.length + suffix.length
    ? specifier.slice(prefix.length, specifier.length - suffix.length)
    : undefined;
}

function expandAlias(alias: Alias, specifier: string): string | undefined {
  const captured = matchPattern(alias.key, specifier);

  return captured === undefined
    ? undefined
    : alias.target.replace("*", () => captured);
}

function listModuleCandidates(
  path: string,
  extensions: readonly string[],
): string[] {
  const extension = extname(path);
  const stem = path.slice(0, path.length - extension.length);

  return assemble(
    [path],
    extensions.map((candidate) => {
      return `${path}${candidate}`;
    }),
    extension !== "" &&
      extensions.map((candidate) => {
        return `${stem}${candidate}`;
      }),
    extensions.map((candidate) => {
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
  const exact = aliases.filter(({ key }) => !key.includes("*"));

  const patterns = toSorted(
    aliases.filter(({ key }) => key.includes("*")),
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

  const [key] = keys(exports)
    .filter((candidate) => {
      return (
        candidate.includes("*") &&
        matchPattern(candidate, subpath) !== undefined
      );
    })
    .toSorted(comparePatternKeys);

  return key !== undefined && getOwn(exports, key) === true;
}

function packageNameOf(specifier: string): string {
  const segments = specifier.split("/");

  return specifier.startsWith(scopePrefix)
    ? segments.slice(0, 2).join("/")
    : (segments[0] ?? specifier);
}

/**
 * Resolves a relative or `#` alias specifier to the first of its expanded
 * path and the candidates `extensions` give that `isFile` accepts, else to
 * the expanded path.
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
    entries(scopes).flatMap(([dir, { packageName }]) => {
      return packageName === undefined ? [] : [[packageName, dir] as const];
    }),
  );

  const ordered = new Map(
    entries(scopes).map(([dir, { aliases }]) => {
      return [dir, orderAliases(aliases)] as const;
    }),
  );

  const classify = memoize(
    (scope: Directory, specifier: string) => {
      const imports = getOwn(scopes, scope);

      for (const alias of ordered.get(scope) ?? []) {
        const expanded = expandAlias(alias, specifier);

        if (expanded !== undefined) {
          const path = posix.join(scope, expanded);

          return {
            kind: "alias",
            path,
            alias,
            expanded: path,
          } satisfies ResolvedSpecifier;
        }
      }

      if (specifier.startsWith(aliasPrefix)) {
        return;
      }

      const name = packageNameOf(specifier);
      const subpath = `${selfSubpath}${specifier.slice(name.length)}`;

      if (name === imports?.packageName) {
        return {
          kind: "self",
          subpath,
        } satisfies ResolvedSpecifier;
      }

      const owner = owners.get(name);

      if (owner !== undefined) {
        return {
          kind: "scope",
          scope: owner,
          subpath,
          exported: isExported(getOwn(scopes, owner)?.exports, subpath),
        } satisfies ResolvedSpecifier;
      }

      return {
        kind: "package",
        name: specifier.startsWith("node:") ? specifier : name,
      } satisfies ResolvedSpecifier;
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

  function toModuleFile(resolved: ResolvedSpecifier): ResolvedSpecifier {
    if (resolved.kind !== "relative" && resolved.kind !== "alias") {
      return resolved;
    }

    const path = listModuleCandidates(resolved.path, extensions).find(isFile);

    return path === undefined || path === resolved.path
      ? resolved
      : { ...resolved, path };
  }

  return function resolveImport(specifier, from) {
    const file = toPosixPath(relative(root, resolve(root, from)));

    const resolved = specifier.startsWith(".")
      ? expandRelative(posix.dirname(file), specifier)
      : classify(findScope(file), specifier);

    return resolved === undefined ? undefined : toModuleFile(resolved);
  };
}
