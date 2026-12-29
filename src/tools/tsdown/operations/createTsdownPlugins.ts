import { join } from "node:path";

import type { TsdownPlugin } from "tsdown";
import type { InferOutput } from "valibot";

import { assemble, filter, isNonEmptyArray, map } from "@auaust/toolkit/array";
import { flatMap } from "@auaust/toolkit/iterable";

import { packageJsonFile } from "#constants";
import { resolveWithin } from "#foundation/filesystem";
import { emittedManifestFile } from "#project/build/constants";
import {
  emptyNamespaces,
  entrySelfReferences,
  pluginNames,
  pluginPrefix,
} from "#tools/tsdown/constants";
import { createBuildSourcesPlugins } from "#tools/tsdown/plugins/createBuildSourcesPlugins.ts";
import { createEmittedManifestPlugins } from "#tools/tsdown/plugins/createEmittedManifestPlugins.ts";
import { createEmptyNamespacesPlugins } from "#tools/tsdown/plugins/createEmptyNamespacesPlugins.ts";
import { createEntrySelfReferencesPlugins } from "#tools/tsdown/plugins/createEntrySelfReferencesPlugins.ts";
import { createInternalTagsPlugins } from "#tools/tsdown/plugins/createInternalTagsPlugins.ts";
import { createOmittedDeclarationsPlugins } from "#tools/tsdown/plugins/createOmittedDeclarationsPlugins.ts";
import type { LoadedConfig } from "#project/config";
import type { PathAliases } from "#project/tsconfig";
import type { optionsSchema } from "#tools/tsdown/config/schemas/optionsSchema.ts";
import type { Directory, PackageName } from "#types";

interface PluginContext {
  packageName: PackageName;
  sourceEntries: PathAliases;
  root: Directory;
}

const pluginFactories = {
  [emptyNamespaces]: (name) => createEmptyNamespacesPlugins(name),
  [entrySelfReferences]: (name, { packageName, sourceEntries, root }) => {
    return createEntrySelfReferencesPlugins(
      name,
      packageName,
      sourceEntries,
      root,
    );
  },
} satisfies Record<(typeof pluginNames)[number], (name: string, context: PluginContext) => TsdownPlugin[]>;

/**
 * The build's plugins: those `switches` leaves on, then the ones the config's
 * commands, internal tags and cleaning call for.
 */
export async function createTsdownPlugins(
  config: LoadedConfig,
  {
    switches,
    packageName,
    sourceEntries,
    commands,
    outDir,
  }: {
    switches: InferOutput<typeof optionsSchema>["plugins"];
    packageName: PackageName;
    sourceEntries: PathAliases;
    commands: readonly string[];
    outDir: Directory;
  },
): Promise<TsdownPlugin[]> {
  const { root } = config.context;

  const { clean } = await config.resolve("build");

  const resources = await config.resolve("resources");

  const { tags } = await config.resolve("docs");

  const internalTags = map(
    filter(tags, ({ output }) => {
      return output === "internal";
    }),
    ({ name }) => {
      return name;
    },
  );

  return assemble(
    flatMap(pluginNames, (name) => {
      return switches[name] === false
        ? []
        : pluginFactories[name](`${pluginPrefix}:${name}`, {
            packageName,
            sourceEntries,
            root,
          });
    }),
    createOmittedDeclarationsPlugins(
      `${pluginPrefix}:bin-declarations`,
      commands,
    ),
    isNonEmptyArray(internalTags) &&
      createInternalTagsPlugins(`${pluginPrefix}:internal-tags`, internalTags),
    createBuildSourcesPlugins(`${pluginPrefix}:build-sources`, {
      root,
      inputs: [packageJsonFile],
    }),
    clean === "emitted" &&
      createEmittedManifestPlugins(`${pluginPrefix}:emitted-manifest`, {
        manifest: join(resources.path("cache.tsdown"), emittedManifestFile),
        outDir: resolveWithin(root, outDir),
      }),
  );
}
