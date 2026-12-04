import { packageJsonFile } from "#constants";
import { syncFiles } from "#foundation/blocks/index.ts";
import { readJsonValue } from "#foundation/json/index.ts";
import { jsonIndentation } from "#project/format/constants.ts";
import { writePackageJsonValue } from "#project/package/index.ts";
import {
  presetSpecifier,
  prettier,
  replacedPresetSpecifier,
} from "#tools/prettier/constants.ts";
import type { LoadedConfig } from "#project/config/index.ts";

/**
 * Points a `package.json` `prettier` key still naming the API subpath to the
 * ready-made config's subpath, leaving any other value.
 */
export async function syncPrettierPreset(config: LoadedConfig) {
  await syncFiles(
    {
      filesystem: config.context.filesystem,
      resolve: config.context.path,
    },
    [
      {
        file: packageJsonFile,
        update(content, path) {
          if (
            readJsonValue(content, path, [prettier]) !== replacedPresetSpecifier
          ) {
            return content;
          }

          return writePackageJsonValue(
            content,
            path,
            [prettier],
            presetSpecifier,
            jsonIndentation,
          );
        },
      },
    ],
  );
}
