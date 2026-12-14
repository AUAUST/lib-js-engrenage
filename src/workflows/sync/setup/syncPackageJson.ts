import { posix } from "node:path";

import { assemble, toArray } from "@auaust/toolkit/array";
import { concat, unique } from "@auaust/toolkit/iterable";
import { max } from "@auaust/toolkit/math";
import { entries, getOwn } from "@auaust/toolkit/object";

import { noRoles } from "#batiment/roles/constants";
import { rootScope } from "#batiment/scopes/constants";
import { packageJsonFile } from "#constants";
import { syncFiles } from "#foundation/blocks";
import { findDirectories } from "#foundation/filesystem";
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
import { changelogFile } from "#tools/changesets/constants";
import { listPnpmWarnings } from "#tools/pnpm";
import { selfLinkSpecifier } from "#tools/pnpm/constants";
import { resolveCommandFile } from "#tools/tsdown";
import { listTsconfigTargets } from "#tools/typescript";
import type { Runtime } from "#project/baseline";
import type { LoadedConfig } from "#project/config";
import type { ResolvedTraits } from "#project/presets";
import type { PackageName } from "#types";

const privateFields = ["publishConfig", "exports"] as const;

function toNodeMajor(runtime: Runtime): number {
  return runtime.kind === "node" ? runtime.major : runtime.node;
}

async function createEnginesFields(
  config: LoadedConfig,
): Promise<PackageField[]> {
  const [names, execution] = await Promise.all([
    listNamespaceEnvironments(config, (kind) => kind.code === "published"),
    config.resolve("environments.execution"),
  ]);

  const majors = names.flatMap((name) => {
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
 * Each bin command pointing at its source executable, which the package's
 * self-link runs in its own repository, its built file in `publishConfig.bin`,
 * and the self-link.
 */
function createBinFields(
  name: PackageName | undefined,
  executables: Readonly<Record<string, BinExecutable>>,
  outDir: string,
): PackageField[] {
  const commands = entries(executables);

  if (commands.length === 0) {
    return [];
  }

  if (name === undefined) {
    throw new Error(
      `The bin commands ${commands
        .map(([command]) => {
          return `'${command}'`;
        })
        .join(", ")} need a package name for the package to link itself`,
    );
  }

  return [
    ...commands.flatMap(([command, executable]): PackageField[] => {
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
    }),
    { location: ["devDependencies", name], value: selfLinkSpecifier },
  ];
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

  const [data, source, bin, roles, filesystem] = await Promise.all([
    resolve("data"),
    resolve("src"),
    resolve("bin"),
    resolve("environmentRoles"),
    context.filesystem,
  ]);

  const shipped = await findDirectories(
    filesystem,
    toArray(concat(data.dirs, sourcemap ? source.dirs : [])),
  );

  const changelog = (await filesystem.exists(changelogFile))
    ? [changelogFile]
    : [];

  const included = toArray(unique(concat([directory], shipped, changelog)));

  const targets = await listTsconfigTargets(config);

  const unshipped = targets
    .filter(({ key, file }) => {
      return (
        key !== "base" && included.some((dir) => file.startsWith(`${dir}/`))
      );
    })
    .map(({ file }) => `!${file}`);

  const files = [...included, ...unshipped];

  const executables = await resolveBinExecutables({
    bin,
    roles: roles.bin ?? noRoles,
    filesystem,
  });

  return [
    { location: ["files"], value: files },
    ...createBinFields(name, executables, directory),
  ];
}

async function createFields(
  config: LoadedConfig,
  traits: ResolvedTraits,
): Promise<PackageField[]> {
  const { resolve } = config;

  const [{ node }, name, visibility] = await Promise.all([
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

  const traits = await config.resolve("traits");

  const fields = await createFields(config, traits);

  await syncFiles(
    {
      filesystem: context.filesystem,
      resolve: context.path,
    },
    [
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
              fields.map(({ location: [field] }) => field),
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

          return fields.reduce((current, { location, value }) => {
            return writePackageJsonValue(
              current,
              path,
              location,
              value,
              jsonIndentation,
            );
          }, content);
        },
      },
    ],
  );
}
