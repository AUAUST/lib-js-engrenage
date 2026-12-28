import { globSync } from "node:fs";
import { dirname, matchesGlob, posix, relative, resolve } from "node:path";
import { stringify } from "node:querystring";

import { escape } from "minimatch";

import {
  isBoolean,
  isNumber,
  isPlainObject,
  isString,
  toArray,
} from "@auaust/toolkit";
import {
  filter,
  flatMap,
  map,
  some,
  toDeduplicated,
  toSorted,
} from "@auaust/toolkit/array";
import { entries, record } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { rootScope } from "#batiment/scopes/constants";
import { toPosixPath } from "#foundation/filesystem";
import { resolveViteRoot } from "#tools/vite/utils/resolveViteRoot.ts";
import type { ModuleLoader } from "#batiment/typescript";
import type { ConfigResolver } from "#project/config";
import type { Directory, Glob } from "#types";

const negation = "!";
const packageFiles = "**/node_modules/**";

/**
 * Escapes `directory` as Node's globs read it, their backslashes separating
 * path segments.
 */
function toLiteralGlob(directory: Directory): Glob {
  return escape(directory, { windowsPathsNoEscape: true, magicalBraces: true });
}

function isQueryValue(value: unknown): value is string | number | boolean {
  return isString(value) || isNumber(value) || isBoolean(value);
}

function readQuery({ query, as }: Readonly<Record<string, unknown>>): string {
  const stated = query ?? as;

  const text = isPlainObject(stated)
    ? stringify(
        record(
          flatMap(entries(stated), ([key, value]) => {
            return isQueryValue(value) ? [[key, value] as const] : [];
          }),
        ),
      )
    : isString(stated)
      ? stated
      : "";

  return text === "" || startsWith(text, "?") ? text : `?${text}`;
}

/**
 * Creates the loader of `import.meta.glob`, listing the files an eager call's
 * globs match on disk, its query appended.
 */
export async function createGlobLoader(
  config: ConfigResolver,
): Promise<ModuleLoader> {
  const resolveImport = await config.resolve("importResolver");

  const root = resolveViteRoot(config.context, await config.resolve("src"));

  const {
    context: { root: projectRoot },
  } = await config.context.scope(rootScope);

  function locate(glob: Glob, base: Directory, importer: string): Glob[] {
    if (startsWith(glob, "/") || startsWith(glob, "**")) {
      return [posix.join(toLiteralGlob(root), glob)];
    }

    if (startsWith(glob, ".")) {
      return [posix.join(toLiteralGlob(base), glob)];
    }

    const resolved = resolveImport(glob, importer);

    return resolved?.kind === "alias"
      ? [posix.join(toLiteralGlob(projectRoot), resolved.path)]
      : [];
  }

  // @debt `globSync` never matches dotfiles and takes no case option, so `exhaustive` only adds packages and `caseSensitive` is ignored
  return function loadGlob([patterns, options], importer) {
    if (!isPlainObject(options) || options["eager"] !== true) {
      return [];
    }

    const directory = dirname(importer);
    const { base: stated } = options;

    const base = !isString(stated)
      ? directory
      : startsWith(stated, "/")
        ? posix.join(root, stated)
        : resolve(directory, stated);

    const globs = filter(toArray(patterns), isString);

    const included = flatMap(globs, (glob) => {
      return startsWith(glob, negation) ? [] : locate(glob, base, importer);
    });

    const excluded = flatMap(globs, (glob) => {
      if (!startsWith(glob, negation)) {
        return [];
      }

      const negated = glob.slice(negation.length);

      return startsWith(negated, "**")
        ? [negated]
        : locate(negated, base, importer);
    });

    if (options["exhaustive"] !== true) {
      excluded.push(packageFiles);
    }

    const files = filter(
      toDeduplicated(
        map(
          filter(
            globSync(included, {
              withFileTypes: true,
              exclude: ({ name }) => {
                return (
                  options["exhaustive"] !== true && name === "node_modules"
                );
              },
            }),
            (entry) => entry.isFile(),
          ),
          ({ parentPath, name }) => resolve(parentPath, name),
        ),
      ),
      (file) => {
        return (
          file !== importer &&
          !some(excluded, (glob) => matchesGlob(file, glob))
        );
      },
    );

    const query = readQuery(options);

    return map(toSorted(files), (file) => {
      const path = toPosixPath(relative(directory, file));

      return `${startsWith(path, "../") ? "" : "./"}${path}${query}`;
    });
  };
}
