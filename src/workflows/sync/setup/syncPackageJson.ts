import { assemble, flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { max } from "@auaust/toolkit/math";
import { getOwn } from "@auaust/toolkit/object";

import { rootScope } from "#batiment/scopes/constants";
import { packageJsonFile } from "#constants";
import { readJsonValue, writeJsonValue } from "#foundation/json";
import { listNamespaceEnvironments } from "#project/environments";
import { jsonIndentation } from "#project/format/constants";
import {
  createPackageJson,
  createScopeFields,
  writePackageJsonValue,
  type PackageField,
} from "#project/package";
import { resolveScopeExports } from "#project/structure";
import { syncFiles } from "#project/sync";
import { listPnpmWarnings } from "#tools/pnpm";
import { selfLinkSpecifier } from "#tools/pnpm/constants";
import { createPublishedFields } from "#workflows/sync/operations/createPublishedFields.ts";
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
