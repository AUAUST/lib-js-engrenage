import { isDeepStrictEqual } from "node:util";

import {
  array,
  lazy,
  null_,
  optional,
  record as recordOf,
  string,
  union,
  type GenericSchema,
} from "valibot";

import { keys } from "@auaust/toolkit/object";

import { syncFiles } from "#foundation/blocks/index.ts";
import { readJsonValue } from "#foundation/json/index.ts";
import { validate } from "#foundation/options/index.ts";
import { jsonIndentation } from "#project/format/constants.ts";
import { writePackageJsonValue } from "#project/package/index.ts";
import { readGeneratedKeys, writeGeneratedKeys } from "#project/sync/index.ts";
import { mergeGenerated } from "#tools/typescript/utils/mergeGenerated.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { ImportTarget } from "#tools/typescript/types/ImportTarget.ts";
import type { File } from "#types/File.ts";

const importTargetSchema: GenericSchema<ImportTarget> = lazy(() => {
  return union([
    string(),
    null_(),
    array(importTargetSchema),
    recordOf(string(), importTargetSchema),
  ]);
});

const importsSchema = optional(recordOf(string(), importTargetSchema));

export async function syncImports(
  config: LoadedConfig,
  file: File,
  imports: Readonly<Record<string, ImportTarget>>,
) {
  const part = `${file}#imports`;

  const recorded = await readGeneratedKeys(config, part);

  await syncFiles(
    {
      filesystem: config.context.filesystem,
      resolve: config.context.path,
    },
    [
      {
        file,
        update(content, path) {
          const current = validate(
            importsSchema,
            readJsonValue(content, path, ["imports"]),
            `${path} imports`,
          );

          if (keys(imports).length === 0 && current === undefined) {
            return content;
          }

          return writePackageJsonValue(
            content,
            path,
            ["imports"],
            mergeGenerated<ImportTarget>(
              path,
              current ?? {},
              imports,
              recorded,
              isDeepStrictEqual,
            ),
            jsonIndentation,
          );
        },
      },
    ],
  );

  await writeGeneratedKeys(config, part, keys(imports));
}
