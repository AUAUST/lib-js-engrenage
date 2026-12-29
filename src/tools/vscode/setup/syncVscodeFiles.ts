import { dirname, relative, resolve } from "node:path";

import { array, optional, string } from "valibot";

import { iterable, toArray } from "@auaust/toolkit";
import { includes } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { engrenage } from "#constants";
import { resolveDataFile } from "#foundation/data";
import { toPosixPath, type Filesystem } from "#foundation/filesystem";
import { readJsonValue, writeJsonValue } from "#foundation/json";
import { emptyObjectFile } from "#foundation/json/constants";
import { validate } from "#foundation/options";
import { jsonIndentation } from "#project/format/constants";
import {
  extensionsFile,
  metadataSchemas,
  settingsFile,
} from "#tools/vscode/constants";
import { createSettingsEdits } from "#tools/vscode/operations/createSettingsEdits.ts";
import { listIntegrations } from "#tools/vscode/operations/listIntegrations.ts";
import { mergeSchemas } from "#tools/vscode/utils/mergeSchemas.ts";
import { mergeSetting } from "#tools/vscode/utils/mergeSetting.ts";
import type { LoadedConfig } from "#project/config";
import type { Directory, File, Glob } from "#types";

// @debt addRecommendations repeats mergeSetting's array insertion; one array merge could serve both files.
function addRecommendations(
  content: string,
  path: File,
  extensions: readonly string[],
): string {
  const recommendations = validate(
    optional(array(string())),
    readJsonValue(content, path, ["recommendations"]),
    `${path} recommendations`,
  );

  let synced = content;

  for (const extension of extensions) {
    if (!includes(recommendations ?? [], extension)) {
      synced = writeJsonValue(
        synced,
        path,
        ["recommendations", -1],
        extension,
        jsonIndentation,
        { isArrayInsertion: true },
      );
    }
  }

  return synced;
}

async function isEnabled(
  filesystem: Filesystem,
  file: File,
  configured: boolean | undefined,
  requested: boolean,
): Promise<boolean> {
  if (configured === false) {
    return false;
  }

  return configured === true || requested || (await filesystem.exists(file));
}

function createSchemas(root: Directory): Map<Glob, string> {
  const packageRoot = dirname(resolveDataFile(`${engrenage}/package.json`));

  const base = resolve(root) === packageRoot
    ? "."
    : `./node_modules/${engrenage}`;

  return new Map(
    iterable.map(metadataSchemas, ({ file, schema }): [Glob, string] => {
      return [
        `**/${file}`,
        `${base}/${toPosixPath(relative(packageRoot, resolveDataFile(schema)))}`,
      ];
    }),
  );
}

/**
 * Merges the settings and extension recommendations of the project's tools into
 * `.vscode/settings.json` and `.vscode/extensions.json`. Each file is written
 * when its option is `true`, or with the option unset when its flag is set or
 * the file exists; never when the option is `false`.
 */
export async function syncVscodeFiles(
  config: LoadedConfig,
  {
    settings = false,
    extensions = false,
  }: {
    /**
     * Writes `.vscode/settings.json` even when it is missing.
     */
    settings?: boolean;
    /**
     * Writes `.vscode/extensions.json` even when it is missing.
     */
    extensions?: boolean;
  } = {},
) {
  const [root, filesystem, resolve, applicable, vscode] = await awaitAll([
    config.context.root,
    config.context.filesystem,
    config.context.path,
    listIntegrations(config),
    config.resolve("vscode"),
  ]);

  const recommendations = toArray(
    iterable.unique(
      iterable.flatMap(applicable, (integration) => {
        return integration.extensions ?? [];
      }),
    ),
  );

  if (await isEnabled(filesystem, settingsFile, vscode.settings, settings)) {
    const path = resolve(settingsFile);

    const edits = await createSettingsEdits(config, applicable);

    let synced = (await filesystem.read(settingsFile)) ?? emptyObjectFile;

    for (const edit of edits) {
      synced = mergeSetting(synced, path, edit);
    }

    synced = mergeSchemas(synced, path, createSchemas(root));

    await filesystem.write(settingsFile, synced);
  }

  if (
    await isEnabled(filesystem, extensionsFile, vscode.extensions, extensions)
  ) {
    await filesystem.write(
      extensionsFile,
      addRecommendations(
        (await filesystem.read(extensionsFile)) ?? emptyObjectFile,
        resolve(extensionsFile),
        recommendations,
      ),
    );
  }
}
