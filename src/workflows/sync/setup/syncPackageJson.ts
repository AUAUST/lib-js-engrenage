import { posix } from "node:path";

import {
  assemble,
  filter,
  flatMap,
  join,
  map,
  some,
  toArray,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { concat, unique } from "@auaust/toolkit/iterable";
import { max } from "@auaust/toolkit/math";
import { entries, getOwn, keys } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { noRoles } from "#batiment/roles/constants";
import { rootScope } from "#batiment/scopes/constants";
import { packageJsonFile } from "#constants";
import { findDirectories } from "#foundation/filesystem";
import { readJsonValue, writeJsonValue } from "#foundation/json";
import {
  listNamespaceEnvironments,
  resolveBinExecutables,
  type BinExecutable,
} from "#project/environments";
import { jsonIndentation } from "#project/format/constants";
import {
  createPackageJson,
  createScopeFields,
  writePackageJsonValue,
  type PackageField,
} from "#project/package";
import { resolveScopeExports } from "#project/structure";
import { syncFiles } from "#project/sync";
import { changelogFile } from "#tools/changesets/constants";
import { listPnpmWarnings } from "#tools/pnpm";
import { selfLinkSpecifier } from "#tools/pnpm/constants";
import { resolveCommandFile } from "#tools/tsdown";
import { listTsconfigTargets } from "#tools/typescript";
import type { Runtime } from "#project/baseline";
import type { LoadedConfig } from "#project/config";
import type { ResolvedTraits } from "#project/presets";
import type { File, PackageName } from "#types";

const privateFields = ["publishConfig", "exports"] as const;

function toNodeMajor(runtime: Runtime): number {
  return runtime.kind === "node" ? runtime.major : runtime.node;
}

async function createEnginesFields(
  config: LoadedConfig,
): Promise<PackageField[]> {
  const [names, execution] = await awaitAll([
    listNamespaceEnvironments(config, (kind) => kind.code === "published"),
    config.resolve("environments.execution"),
  ]);

  const majors = flatMap(names, (name) => {
    const runtime = getOwn(execution, name)?.runtime;

    return runtime === undefined ? [] : toNodeMajor(runtime);
  });

  return majors.length === 0
    ? []
    : [
        {
          location: ["engines", "node"],
          value: `>=${max(...majors)}`,
        },
      ];
}

/**
 * Each bin command pointing at its source executable, and its built file in
 * `publishConfig.bin`.
 */
function createBinFields(
  executables: Readonly<Record<string, BinExecutable>>,
  outDir: string,
): PackageField[] {
  return flatMap(
    entries(executables),
    ([command, executable]): PackageField[] => {
      return [
        {
          location: ["bin", command],
          value: `./${posix.normalize(executable.file)}`,
        },
        {
          location: ["publishConfig", "bin", command],
          value: resolveCommandFile(executable, outDir),
        },
      ];
    },
  );
}

/**
 * The self-link through which the package's repository runs its `commands`
 * from source.
 *
 * @throws {Error} The package has commands but no name.
 */
function createSelfLinkFields(
  name: PackageName | undefined,
  commands: readonly string[],
): PackageField[] {
  if (commands.length === 0) {
    return [];
  }

  if (name === undefined) {
    throw new Error(
      `The bin commands ${join(
        map(commands, (command) => {
          return `'${command}'`;
        }),
        ", ",
      )} need a package name for the package to link itself`,
    );
  }

  return [{ location: ["devDependencies", name], value: selfLinkSpecifier }];
}

function removeSelfLink(
  content: string,
  path: File,
  name: PackageName,
): string {
  const location = ["devDependencies", name];

  return readJsonValue(content, path, location) === selfLinkSpecifier
    ? writeJsonValue(content, path, location, undefined, jsonIndentation)
    : content;
}

async function createPublishedFields(
  config: LoadedConfig,
  name: PackageName | undefined,
): Promise<PackageField[]> {
  const { resolve, context } = config;

  const { sourcemap } = await resolve("build");

  const directory = await resolve("build.outDir");

  if (directory === undefined) {
    return [];
  }

  const [data, source, bin, roles, filesystem] = await awaitAll([
    resolve("data"),
    resolve("src"),
    resolve("bin"),
    resolve("environmentRoles"),
    context.filesystem,
  ]);

  const shipped = await findDirectories(
    filesystem,
    assemble(data.dirs, sourcemap ? source.dirs : []),
  );

  const included = toArray(
    unique(concat([directory], shipped, [changelogFile])),
  );

  const targets = await listTsconfigTargets(config);

  const unshipped = map(
    filter(targets, ({ key, file }) => {
      return (
        key !== "base" && some(included, (dir) => startsWith(file, `${dir}/`))
      );
    }),
    ({ file }) => `!${file}`,
  );

  const files = [...included, ...unshipped];

  const executables = await resolveBinExecutables({
    bin,
    roles: roles.bin ?? noRoles,
    filesystem,
  });

  return [
    { location: ["files"], value: files },
    ...createBinFields(executables, directory),
    ...(bin.selfLink ? createSelfLinkFields(name, keys(executables)) : []),
  ];
}

async function createFields(
  config: LoadedConfig,
  traits: ResolvedTraits,
): Promise<PackageField[]> {
  const { resolve } = config;

  const [{ node }, name, visibility] = await awaitAll([
    resolve("runtime"),
    resolve("name"),
    resolve("visibility"),
  ]);

  const fields = createScopeFields({
    name,
    node,
    published: traits.published,
    visibility,
  });

  // @debt an unpublished root no workspace imports any more keeps the `exports` sync last wrote, then warned about as hand-set
  if (!traits.published) {
    const scopeExports = await resolveScopeExports(config);

    const exports = scopeExports.get(rootScope);

    return assemble(
      fields,
      exports !== undefined && [
        { location: ["exports"], value: exports } as const,
      ],
    );
  }

  return [
    ...fields,
    ...(await createEnginesFields(config)),
    ...(await createPublishedFields(config, name)),
  ];
}

export async function syncPackageJson(config: LoadedConfig) {
  const { context } = config;

  const root = context.root;

  const [traits, name, bin] = await awaitAll([
    config.resolve("traits"),
    config.resolve("name"),
    config.resolve("bin"),
  ]);

  const fields = await createFields(config, traits);

  await syncFiles(context, [
    {
      file: packageJsonFile,
      update(content, path) {
        const packageJson = createPackageJson({
          root,
          path,
          content,
        });

        for (const warning of listPnpmWarnings(packageJson)) {
          context.reporter.warn(warning, { source: packageJsonFile });
        }

        if (!traits.published) {
          const written = new Set(
            map(fields, ({ location: [field] }) => {
              return field;
            }),
          );

          for (const field of privateFields) {
            if (
              !written.has(field) &&
              packageJson.optional[field] !== undefined
            ) {
              context.reporter.warn(
                `package.json: ${field} is set, but the config resolves without the \`published\` trait, so sync treats the package as private; set a preset carrying that trait`,
                { source: packageJsonFile },
              );
            }
          }
        }

        const base = name === undefined || bin.selfLink
          ? content
          : removeSelfLink(content, path, name);

        return fields.reduce((current, { location, value }) => {
          return writePackageJsonValue(
            current,
            path,
            location,
            value,
            jsonIndentation,
          );
        }, base);
      },
    },
  ]);
}
