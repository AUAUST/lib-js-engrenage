import { posix } from "node:path";

import {
  assemble,
  filter,
  flat,
  flatMap,
  join,
  map,
  some,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, freeze, getOwn } from "@auaust/toolkit/object";
import { endsWith, startsWith } from "@auaust/toolkit/string";

import { findFileExtension } from "#batiment/languages";
import {
  listAddressCollisions,
  listNamespaceDirectories,
  renderStructureDiagnostic,
  type Alias,
  type ResolvedStructure,
} from "#batiment/structure";
import { createExactAliases } from "#project/structure/operations/createExactAliases.ts";
import { createSourceAliases } from "#project/structure/operations/createSourceAliases.ts";
import { getAliasTarget } from "#project/structure/utils/getAliasTarget.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { LanguageExtensions } from "#project/environments";
import type { AliasesOption, ResolvedAliases } from "#project/structure/types";
import type { Directories, Directory, File } from "#types";

const bundlerPrefix = "#";

const packageJsonAlias: Alias = {
  key: "#package.json",
  target: "./package.json",
  source: "project root",
};

function createDefinedAliases(
  option: AliasesOption,
  source: string,
  bundled: boolean,
): Alias[] {
  return map(entries(option.define), ([key, target]): Alias => {
    if (!startsWith(key, bundlerPrefix) && !bundled) {
      throw new Error(
        `${source} defines the bundler alias ${key}, which needs the src environment's bundler pass, environments.src.bundled`,
      );
    }

    return {
      key,
      target,
      source,
    };
  });
}

function assertUnique(aliases: readonly Alias[]) {
  const seen = new Map<string, Alias>();

  for (const alias of aliases) {
    const previous = seen.get(alias.key);

    if (previous !== undefined) {
      throw new Error(
        `Alias ${alias.key} is declared by ${previous.source} and by ${alias.source}`,
      );
    }

    seen.set(alias.key, alias);
  }
}

export async function resolveAliases({
  filesystem,
  scope,
  options,
  bundled,
  namespaces,
  data,
  outDir,
  structures,
  source,
  declarations,
  extensionsOf,
  isTestFile,
}: {
  filesystem: Filesystem;
  scope: Directory;
  options: { global: AliasesOption; src: AliasesOption };
  bundled: boolean;
  namespaces: Readonly<Record<string, Directories>>;
  data: Directories;
  outDir: Directory | undefined;
  structures: ResolvedStructure;
  /**
   * The namespace whose children get the source aliases.
   */
  source: string | undefined;
  /**
   * The declaration file suffixes of the module languages, whose files
   * get no alias.
   */
  declarations: readonly string[];
  /**
   * The extensions of the module languages the environment covering a file
   * selects, which aliases target.
   */
  extensionsOf: LanguageExtensions;
  isTestFile(file: File): boolean;
}): Promise<ResolvedAliases> {
  if (!options.global.enabled) {
    return freeze({
      enabled: false,
      global: [],
      src: [],
    });
  }

  const collisions = listAddressCollisions(structures);

  if (collisions.length > 0) {
    throw new Error(
      `Aliases derive from a structure giving several members one address:\n${join(map(collisions, renderStructureDiagnostic), "\n")}`,
    );
  }

  const generatedSource = options.src.enabled && options.src.generated
    ? source
    : undefined;

  // @debt restates for any language the module matcher `createModuleMatcher` (`tools/typescript`) builds for TypeScript barrels; one project-level matcher would keep aliases and barrels from drifting
  function isModule(file: string): boolean {
    return (
      !some(declarations, (suffix) => endsWith(file, suffix)) &&
      !isTestFile(file) &&
      findFileExtension(file, extensionsOf(file)) !== undefined
    );
  }

  async function createRootAliases(
    name: string,
    dir: Directory,
  ): Promise<Alias[]> {
    if (
      dir === scope ||
      dir === outDir ||
      !(await filesystem.isDirectory(dir))
    ) {
      return [];
    }

    const label = `${name} environment`;
    const structure = getOwn(structures, name);

    const indexes = structure === undefined
      ? []
      : await awaitAll(
          map(
            filter(listNamespaceDirectories(structure), ({ directory }) => {
              return directory === dir;
            }),
            (directory) => {
              return createExactAliases(filesystem, {
                scope,
                structure,
                isModule,
                extensionsOf,
                directory,
                keyOf: (path) => posix.relative(scope, path),
                label,
              });
            },
          ),
        );

    return [
      {
        key: `#${posix.relative(scope, dir)}/*`,
        target: `${getAliasTarget(scope, dir)}/*`,
        source: label,
        path: dir,
      },
      ...flat(indexes),
    ];
  }

  const roots = flat(
    await awaitAll(
      flatMap(entries(namespaces), ([name, dirs]) => {
        return name === generatedSource
          ? []
          : map(dirs, (dir) => createRootAliases(name, dir));
      }),
    ),
  );

  const dataAliases = flat(
    await awaitAll(
      map(data, async (dir): Promise<Alias[]> => {
        return (await filesystem.isDirectory(dir))
          ? [
              {
                key: `#${posix.relative(scope, dir)}/*`,
                target: `${getAliasTarget(scope, dir)}/*`,
                source: "data environment",
                path: dir,
              },
            ]
          : [];
      }),
    ),
  );

  const global = assemble(
    options.global.generated && [...roots, ...dataAliases, packageJsonAlias],
    createDefinedAliases(options.global, "aliases.define", bundled),
  );

  const sourceStructure = generatedSource === undefined
    ? undefined
    : getOwn(structures, generatedSource);

  const sourceAliases = options.src.enabled
    ? assemble(
        sourceStructure !== undefined &&
          (await createSourceAliases(
            filesystem,
            scope,
            sourceStructure,
            declarations,
            extensionsOf,
            isModule,
          )),
        createDefinedAliases(options.src, "src.aliases.define", bundled),
      )
    : [];

  assertUnique([...global, ...sourceAliases]);

  return freeze({
    enabled: true,
    global,
    src: sourceAliases,
  });
}
