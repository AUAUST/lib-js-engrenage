import { createRequire } from "node:module";

import { object, string } from "valibot";

import { changesetsCli, changesetsConfig, packageJsonFile } from "#constants";
import { syncFiles } from "#foundation/blocks/index.ts";
import { readJsonFile } from "#foundation/filesystem/index.ts";
import { applyJsonEdits, flattenJsonObject } from "#foundation/json/index.ts";
import { validate } from "#foundation/options/index.ts";
import { jsonIndentation } from "#project/format/constants.ts";
import { accessByVisibility } from "#project/package/constants.ts";
import { configFile } from "#tools/changesets/constants.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { File } from "#types/File.ts";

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
 * config version and, for a published package, sets its `access` from the package
 * visibility. Does nothing without the file.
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
          return applyJsonEdits(content, path, options, jsonIndentation);
        },
      },
    ],
  );
}
