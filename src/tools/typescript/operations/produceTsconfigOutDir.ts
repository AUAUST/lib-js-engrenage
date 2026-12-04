import { resolve } from "node:path";

import { rootScope } from "#batiment/scopes/constants.ts";
import { emptyObjectFile } from "#foundation/json/constants.ts";
import { applyJsonEdits, type JsonEdit } from "#foundation/json/index.ts";
import { jsonIndentation } from "#project/format/constants.ts";
import {
  createTsconfig,
  toTsconfigSpecifier,
  type TsconfigTarget,
} from "#project/tsconfig/index.ts";
import { produceTsconfigExtends } from "#tools/typescript/operations/produceTsconfigExtends.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { Directory } from "#types/Directory.ts";

const outDirLocation = ["compilerOptions", "outDir"];

async function resolveInheritedOutDir(
  config: LoadedConfig,
  target: TsconfigTarget,
): Promise<Directory | undefined> {
  const { root, filesystem, path: resolvePath } = config.context;

  const path = resolvePath(target.file);

  const content = applyJsonEdits(
    (await filesystem.read(path)) ?? emptyObjectFile,
    target.file,
    [
      ...(await produceTsconfigExtends(config, target)),
      { path: outDirLocation, value: undefined },
    ],
    jsonIndentation,
  );

  const tsconfig = await createTsconfig({
    root,
    path,
    filesystem,
    content,
  });

  return tsconfig.optional.compilerOptions?.outDir;
}

export async function produceTsconfigOutDir(
  config: LoadedConfig,
  target: TsconfigTarget,
): Promise<readonly JsonEdit[]> {
  const { configuredOutDir: outDir } = await config.resolve("build");

  if (
    target.key !== "src" ||
    target.scope !== rootScope ||
    outDir === undefined
  ) {
    return [];
  }

  const inherited = await resolveInheritedOutDir(config, target);

  const resolvePath = config.context.path;

  if (inherited !== undefined && resolve(inherited) === resolvePath(outDir)) {
    return [];
  }

  return [
    {
      path: outDirLocation,
      value: toTsconfigSpecifier(target.file, outDir),
    },
  ];
}
