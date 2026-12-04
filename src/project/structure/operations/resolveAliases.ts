import { join, posix } from "node:path";

import { flat, map } from "@auaust/toolkit/array";
import { entries, freeze, getOwn } from "@auaust/toolkit/object";

import {
  listNamespaceDirectories,
  qualifyPath,
  type Alias,
  type NamespaceDirectory,
  type NamespaceStructure,
  type ResolvedAliases,
  type ResolvedStructure,
} from "#batiment/structure";
import {
  findFileExtension,
  type LanguageEntry,
  type LanguageExtensions,
  type ModuleMatcher,
} from "#project/environments";
import { listFixedRoleFiles } from "#project/structure/operations/listFixedRoleFiles.ts";
import { listIndexDirectories } from "#project/structure/operations/listIndexDirectories.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { AliasesOption } from "#project/structure/types";
import type { Directories, Directory, File } from "#types";

const bundlerPrefix = "#";

const packageJsonAlias: Alias = {
  key: "#package.json",
  target: "./package.json",
  source: "project root",
};

function targetOf(scope: Directory, path: string): string {
  return `./${posix.relative(scope, path)}`;
}

const sourceLabel = "src entry";

function createPatternAlias(
  scope: Directory,
  name: string,
  path: Directory,
): Alias {
  return {
    key: `#${name}/*`,
    target: `${targetOf(scope, path)}/*`,
    source: `${sourceLabel} ${path}`,
    path,
  };
}

function createFileAlias(
  scope: Directory,
  path: File,
  {
    key,
    label,
    extensionsOf,
  }: {
    key: string;
    label: string;
    extensionsOf: LanguageExtensions;
  },
): Alias[] {
  const found = findFileExtension(path, extensionsOf(path));

  return found === undefined
    ? []
    : [
        {
          key: `#${key.slice(0, -found.length)}`,
          target: targetOf(scope, path),
          source: `${label} ${path}`,
          path,
        },
      ];
}

async function createExactAliases(
  filesystem: Filesystem,
  {
    scope,
    structure,
    isModule,
    extensionsOf,
    directory,
    keyOf,
    label,
  }: {
    scope: Directory;
    structure: NamespaceStructure;
    isModule: ModuleMatcher;
    extensionsOf: LanguageExtensions;
    directory: NamespaceDirectory;
    keyOf(path: string): string;
    label: string;
  },
): Promise<Alias[]> {
  const [indexes, files] = await Promise.all([
    listIndexDirectories(filesystem, structure, isModule, directory),
    listFixedRoleFiles(filesystem, structure, directory),
  ]);

  return [
    ...indexes.map((path): Alias => {
      return {
        key: `#${keyOf(path)}`,
        target: targetOf(scope, join(path, structure.indexFile)),
        source: `${label} ${path}`,
        path,
      };
    }),
    ...files.flatMap((path) => {
      return createFileAlias(scope, path, {
        key: keyOf(path),
        label,
        extensionsOf,
      });
    }),
  ];
}

async function createSourceAliases(
  filesystem: Filesystem,
  scope: Directory,
  structure: NamespaceStructure,
  declarations: string | undefined,
  extensionsOf: LanguageExtensions,
  isModule: ModuleMatcher,
): Promise<Alias[]> {
  const { indexFile, entryFile } = structure;
  const namespaceDirectories = listNamespaceDirectories(structure);

  const qualified = namespaceDirectories
    .filter(({ node }) => node.qualified === true)
    .map(({ node }) => `${bundlerPrefix}${node.name}`);

  function isTaken({ node }: NamespaceDirectory, { key }: Alias): boolean {
    return (
      node.qualified !== true &&
      qualified.some((each) => {
        return key === each || key.startsWith(`${each}/`);
      })
    );
  }

  const aliases = await Promise.all(
    namespaceDirectories.map(async (directory) => {
      function keyOf(path: string): string {
        const key = posix.relative(directory.directory, path);

        return qualifyPath(directory.node, key);
      }

      const listed = await filesystem.list(directory.directory, {
        recursive: false,
      });

      const files = listed.flatMap((file): Alias[] => {
        const name = posix.basename(file);

        if (
          name === indexFile ||
          name === entryFile ||
          (declarations !== undefined && name.endsWith(declarations))
        ) {
          return [];
        }

        return createFileAlias(scope, join(directory.directory, name), {
          key: keyOf(join(directory.directory, name)),
          label: sourceLabel,
          extensionsOf,
        });
      });

      const held = [
        ...directory.node.children.map((child) => {
          return createPatternAlias(scope, keyOf(child.path), child.path);
        }),
        ...(await createExactAliases(filesystem, {
          scope,
          structure,
          isModule,
          extensionsOf,
          directory,
          keyOf,
          label: sourceLabel,
        })),
      ];

      return [held, files].map((each) => {
        return each.filter((alias) => !isTaken(directory, alias));
      });
    }),
  );

  return [0, 1].flatMap((part) => {
    return aliases.flatMap((each) => {
      return each[part] ?? [];
    });
  });
}

function createDefinedAliases(
  option: AliasesOption,
  source: string,
  bundled: boolean,
): Alias[] {
  return map(entries(option.define), ([key, target]): Alias => {
    if (!key.startsWith(bundlerPrefix) && !bundled) {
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
  language,
  extensionsOf,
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
  language: LanguageEntry;
  extensionsOf: LanguageExtensions;
}): Promise<ResolvedAliases> {
  if (!options.global.enabled) {
    return freeze({
      enabled: false,
      global: [],
      src: [],
    });
  }

  const generatedSource = options.src.enabled && options.src.generated
    ? source
    : undefined;

  const { declarations } = language;

  function isModule(file: string): boolean {
    return (
      (declarations === undefined || !file.endsWith(declarations)) &&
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
      : await Promise.all(
          listNamespaceDirectories(structure)
            .filter(({ directory }) => directory === dir)
            .map((directory) => {
              return createExactAliases(filesystem, {
                scope,
                structure,
                isModule,
                extensionsOf,
                directory,
                keyOf: (path) => posix.relative(scope, path),
                label,
              });
            }),
        );

    return [
      {
        key: `#${posix.relative(scope, dir)}/*`,
        target: `${targetOf(scope, dir)}/*`,
        source: label,
        path: dir,
      },
      ...indexes.flat(),
    ];
  }

  const roots = flat(
    await Promise.all(
      entries(namespaces).flatMap(([name, dirs]) => {
        return name === generatedSource
          ? []
          : dirs.map((dir) => createRootAliases(name, dir));
      }),
    ),
  );

  const dataAliases = flat(
    await Promise.all(
      data.map(async (dir): Promise<Alias[]> => {
        return (await filesystem.isDirectory(dir))
          ? [
              {
                key: `#${posix.relative(scope, dir)}/*`,
                target: `${targetOf(scope, dir)}/*`,
                source: "data environment",
                path: dir,
              },
            ]
          : [];
      }),
    ),
  );

  const global = [
    ...(options.global.generated
      ? [...roots, ...dataAliases, packageJsonAlias]
      : []),
    ...createDefinedAliases(options.global, "aliases.define", bundled),
  ];

  const sourceStructure = generatedSource === undefined
    ? undefined
    : getOwn(structures, generatedSource);

  const sourceAliases = options.src.enabled
    ? [
        ...(sourceStructure === undefined
          ? []
          : await createSourceAliases(
              filesystem,
              scope,
              sourceStructure,
              declarations,
              extensionsOf,
              isModule,
            )),
        ...createDefinedAliases(options.src, "src.aliases.define", bundled),
      ]
    : [];

  assertUnique([...global, ...sourceAliases]);

  return freeze({
    enabled: true,
    global,
    src: sourceAliases,
  });
}
