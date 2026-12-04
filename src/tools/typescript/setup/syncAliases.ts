import { isDeepStrictEqual } from "node:util";

import { map } from "@auaust/toolkit/array";
import { getOwn, keys, record } from "@auaust/toolkit/object";

import { packageJsonFile } from "#constants";
import { emptyObjectFile } from "#foundation/json/constants.ts";
import { applyJsonEdits } from "#foundation/json/index.ts";
import { jsonIndentation } from "#project/format/constants.ts";
import { readGeneratedKeys, writeGeneratedKeys } from "#project/sync/index.ts";
import {
  readTsconfigPaths,
  toTsconfigSpecifier,
} from "#project/tsconfig/index.ts";
import { importPrefix } from "#tools/typescript/constants.ts";
import { syncImports } from "#tools/typescript/operations/syncImports.ts";
import { listSubpathImports } from "#tools/typescript/utils/listSubpathImports.ts";
import { mergeGenerated } from "#tools/typescript/utils/mergeGenerated.ts";
import type { Alias } from "#batiment/structure/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";

const pathsPart = "tsconfig#paths";

async function syncPaths(config: LoadedConfig, aliases: readonly Alias[]) {
  const typescript = await config.resolve("typescript");

  const { file } = typescript.tsconfig;
  const filesystem = config.context.filesystem;

  const generated = record(
    map(aliases, ({ key, target }) => {
      return [key, [toTsconfigSpecifier(file, target)]] as const;
    }),
  );

  const current = await readTsconfigPaths(config, file);

  const paths = mergeGenerated(
    file,
    current,
    generated,
    await readGeneratedKeys(config, pathsPart),
    isDeepStrictEqual,
  );

  if (keys(paths).length > 0 || keys(current).length > 0) {
    await filesystem.write(
      file,
      applyJsonEdits(
        (await filesystem.read(file)) ?? emptyObjectFile,
        file,
        [
          {
            path: ["compilerOptions", "paths"],
            value: paths,
          },
        ],
        jsonIndentation,
      ),
    );
  }

  await writeGeneratedKeys(config, pathsPart, keys(generated));
}

export async function syncAliases(config: LoadedConfig) {
  const { enabled, global, src } = await config.resolve("aliases");

  if (!enabled) {
    return;
  }

  const execution = await config.resolve("environments.execution");

  // @debt Reads `bundled` from the src environment alone, though the namespace's other directories may lie in environments bundled otherwise.
  const bundled = getOwn(execution, "src")?.bundled ?? false;

  await syncImports(
    config,
    packageJsonFile,
    listSubpathImports([...global, ...src]),
  );

  if (bundled) {
    await syncPaths(
      config,
      src.filter(({ key }) => !key.startsWith(importPrefix)),
    );
  }
}
