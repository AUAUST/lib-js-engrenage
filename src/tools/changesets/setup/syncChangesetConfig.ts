import { createRequire } from "node:module";

import { object, string } from "valibot";

import { isArray, isString } from "@auaust/toolkit";
import { includes } from "@auaust/toolkit/array";

import { changesetsCli, changesetsConfig, packageJsonFile } from "#constants";
import { syncFiles } from "#foundation/blocks";
import { readJsonFile } from "#foundation/filesystem";
import {
  applyJsonEdits,
  flattenJsonObject,
  readJsonValue,
} from "#foundation/json";
import { validate } from "#foundation/options";
import { jsonIndentation } from "#project/format/constants";
import { accessByVisibility } from "#project/package/constants";
import {
  changelogFormatter,
  configFile,
  replacedChangelogFormatters,
} from "#tools/changesets/constants";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

const changelogKey = "changelog";

function keepsFormatter(content: string, path: File): boolean {
  const value = readJsonValue(content, path, [changelogKey]);

  const formatter: unknown = isArray(value) ? value[0] : value;

  if (formatter == null) {
    return false;
  }

  return (
    !isString(formatter) || !includes(replacedChangelogFormatters, formatter)
  );
}

// @debt `createRequire().resolve` walks node_modules synchronously; Node has no promise-based module resolution
async function resolveConfigVersion(packageJsonPath: File): Promise<string> {
  try {
    const cliManifest = createRequire(packageJsonPath).resolve(
      `${changesetsCli}/${packageJsonFile}`,
    );

    const configManifest = createRequire(cliManifest).resolve(
      `${changesetsConfig}/${packageJsonFile}`,
    );

    return validate(
      object({
        version: string(),
      }),
      await readJsonFile(configManifest),
      configManifest,
    ).version;
  } catch (error) {
    throw new Error(
      `Cannot resolve the installed ${changesetsConfig} version from ${packageJsonPath}`,
      {
        cause: error,
      },
    );
  }
}

/**
 * Points the `$schema` of an existing `.changeset/config.json` to the installed
 * config version, sets engrenage's changelog formatter unless the config names
 * a formatter of the project's choice and, for a published package, sets its
 * `access` from the package visibility. Does nothing without the file.
 *
 * @throws {Error} No `package.json` exists, or the installed version
 * cannot be read.
 */
export async function syncChangesetConfig(config: LoadedConfig) {
  const filesystem = config.context.filesystem;

  if (!(await filesystem.exists(configFile))) {
    return;
  }

  const packageJsonPath = await config.resolve("packageJsonPath");

  // @debt repeats the "No package.json found" guard of createStepContext and createTsdownConfig
  if (packageJsonPath === undefined) {
    throw new Error(`No ${packageJsonFile} found in ${config.context.root}`);
  }

  const version = await resolveConfigVersion(packageJsonPath);

  const traits = await config.resolve("traits");

  const options = flattenJsonObject({
    $schema: `https://unpkg.com/${changesetsConfig}@${version}/schema.json`,
    ...(traits.published && {
      access: accessByVisibility[await config.resolve("visibility")],
    }),
  });

  await syncFiles(
    {
      filesystem,
      resolve: config.context.path,
    },
    [
      {
        file: configFile,
        update(content, path) {
          const formatter = keepsFormatter(content, path)
            ? []
            : flattenJsonObject({ [changelogKey]: changelogFormatter });

          return applyJsonEdits(
            content,
            path,
            [...options, ...formatter],
            jsonIndentation,
          );
        },
      },
    ],
  );
}
