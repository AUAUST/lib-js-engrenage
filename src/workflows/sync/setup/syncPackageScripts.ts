import { isArray, isBoolean, isPlainObject, isString } from "@auaust/toolkit";
import { includes, toArray } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { packageJsonFile } from "#constants";
import { syncFiles } from "#foundation/blocks";
import { readJsonValue, writeJsonValue } from "#foundation/json";
import { resolveListOption, type ManagedListOption } from "#foundation/options";
import { jsonIndentation } from "#project/format/constants";
import {
  joinPackageScripts,
  listPackageScripts,
  writePackageJsonValue,
  type ListedScript,
  type ScriptCatalogue,
} from "#project/package";
import { explainReservedScript } from "#tools/pnpm";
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

function appendedScript(name: string): ListedScript {
  return {
    script: name,
    command: `engrenage ${name}`,
    promise: "pnpm <name>",
    origin: "`packageScripts`",
  };
}

function refuseReservedNames(
  names: readonly string[],
  { scripts }: ScriptCatalogue,
): void {
  for (const name of names) {
    const listed = scripts.filter(({ script }) => script === name);

    for (const { promise, origin } of listed.length > 0
      ? listed
      : [appendedScript(name)]) {
      const reason = explainReservedScript(name, promise);

      if (reason !== undefined) {
        throw new Error(
          `scripts.${name}, given by ${origin}: ${reason}; rename it or keep it out of \`packageScripts\``,
        );
      }
    }
  }
}

function isStale(
  name: string,
  value: unknown,
  commands: ReadonlyMap<string, string>,
  { runners }: ScriptCatalogue,
): boolean {
  return (
    value === commands.get(name) ||
    runners.some((runner) => value === `${runner} ${name}`)
  );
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
 *
 * @throws When a managed name is one pnpm reserves against how the project runs
 * it, or a script set's script is given more than once.
 */
export async function syncPackageScripts(config: LoadedConfig) {
  const { context } = config;

  const option = await config.resolve("packageScripts");

  const catalogue: ScriptCatalogue = option === false
    ? { scripts: [], runners: [] }
    : await listPackageScripts(config);

  const names = resolveListOption(
    option,
    () => {
      return toArray(new Set(catalogue.scripts.map(({ script }) => script)));
    },
    "packageScripts",
    context.reporter,
  );

  if (names === false) {
    return;
  }

  refuseReservedNames(names, catalogue);

  const commands = joinPackageScripts(catalogue.scripts);

  const excluded = listExcluded(option);

  const managed = new Map(
    names.map((name) => {
      return [name, commands.get(name) ?? `engrenage ${name}`];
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
              isStale(name, current[name], commands, catalogue)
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
