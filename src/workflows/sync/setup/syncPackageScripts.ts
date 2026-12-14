import { isArray, isBoolean, isPlainObject, isString } from "@auaust/toolkit";
import { includes, toArray } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { packageJsonFile } from "#constants";
import { syncFiles } from "#foundation/blocks";
import { readJsonValue, writeJsonValue } from "#foundation/json";
import { resolveListOption, type ManagedListOption } from "#foundation/options";
import { jsonIndentation } from "#project/format/constants";
import { resolvePackageScripts, writePackageJsonValue } from "#project/package";
import type { LoadedConfig } from "#project/config";

const scriptsLocation: [string] = ["scripts"];

function listExcluded(
  option: ManagedListOption<string> | undefined,
): readonly string[] {
  if (
    option == null ||
    isBoolean(option) ||
    isString(option) ||
    isArray(option)
  ) {
    return [];
  }

  const { exclude } = option;

  if (exclude === undefined) {
    return [];
  }

  return isString(exclude) ? [exclude] : exclude;
}

function readScripts(content: string, path: string): Record<string, unknown> {
  const scripts = readJsonValue(content, path, scriptsLocation);

  if (scripts === undefined) {
    return {};
  }

  if (!isPlainObject(scripts)) {
    throw new Error(`${path} scripts is no object`);
  }

  return scripts;
}

/**
 * Writes each script `packageScripts` manages, from the installed tools'
 * contributions or as `engrenage <name>` for a name none contributes, reporting
 * each different value it overwrites, and removes each other entry equal to the
 * value the contributions give its name, unless excluded.
 */
export async function syncPackageScripts(config: LoadedConfig) {
  const { context } = config;

  const option = await config.resolve("packageScripts");

  const catalogue = option === false
    ? new Map<string, string>()
    : await resolvePackageScripts(config);

  const names = resolveListOption(
    option,
    () => toArray(catalogue.keys()),
    "packageScripts",
    context.reporter,
  );

  if (names === false) {
    return;
  }

  const excluded = listExcluded(option);

  const managed = new Map(
    names.map((name) => {
      return [name, catalogue.get(name) ?? `engrenage ${name}`];
    }),
  );

  await syncFiles(
    {
      filesystem: context.filesystem,
      resolve: context.path,
    },
    [
      {
        file: packageJsonFile,
        update(content, path) {
          const current = readScripts(content, path);

          let written = content;

          for (const [name, command] of managed) {
            const value = current[name];

            if (value === command) {
              continue;
            }

            if (value !== undefined) {
              context.reporter.warn(
                `scripts.${name} overwritten with \`${command}\`; exclude it from \`packageScripts\` to keep a value of its own`,
                { source: packageJsonFile },
              );
            }

            written = writePackageJsonValue(
              written,
              path,
              [...scriptsLocation, name],
              command,
              jsonIndentation,
            );
          }

          for (const name of keys(current)) {
            if (
              !managed.has(name) &&
              !includes(excluded, name) &&
              current[name] === catalogue.get(name)
            ) {
              written = writeJsonValue(
                written,
                path,
                [...scriptsLocation, name],
                undefined,
                jsonIndentation,
              );
            }
          }

          return written;
        },
      },
    ],
  );
}
