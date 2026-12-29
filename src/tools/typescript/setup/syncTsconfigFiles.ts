import { map } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";
import { endsWith } from "@auaust/toolkit/string";

import { applyJsonEdits } from "#foundation/json";
import { emptyObjectFile } from "#foundation/json/constants";
import {
  listTsconfigRegistrations,
  resolveEnvironmentTsconfig,
} from "#project/environments";
import { jsonIndentation } from "#project/format/constants";
import {
  listGeneratedParts,
  readGeneratedKeys,
  writeGeneratedKeys,
} from "#project/sync";
import { createTsconfigEdits } from "#tools/typescript/operations/createTsconfigEdits.ts";
import { listTsconfigTargets } from "#tools/typescript/operations/listTsconfigTargets.ts";
import type { LoadedConfig } from "#project/config";
import type { TsconfigTarget } from "#project/tsconfig";
import type { File } from "#types";

const compilerOptionsPartSuffix = "#compilerOptions";

function toCompilerOptionsPart({ file }: TsconfigTarget) {
  return `${file}${compilerOptionsPartSuffix}`;
}

async function writeTsconfig(config: LoadedConfig, target: TsconfigTarget) {
  const filesystem = config.context.filesystem;

  const part = toCompilerOptionsPart(target);

  const recorded = await readGeneratedKeys(config, part);

  const current = await filesystem.read(target.file);

  await filesystem.write(
    target.file,
    applyJsonEdits(
      current ?? emptyObjectFile,
      target.file,
      await createTsconfigEdits(config, target, recorded),
      jsonIndentation,
    ),
  );

  const configured = keys(target.compilerOptions);

  if (recorded !== undefined || configured.length > 0) {
    await writeGeneratedKeys(config, part, configured);
  }
}

async function listDeclaredTsconfigFiles(
  config: LoadedConfig,
): Promise<readonly File[]> {
  const registrations = await listTsconfigRegistrations(config);

  const files: File[] = [];

  for (const key of [...map(registrations, ({ name }) => name), "tests.dist"]) {
    const { file } = await resolveEnvironmentTsconfig(config, key);

    if (file !== undefined) {
      files.push(file);
    }
  }

  return files;
}

export async function syncTsconfigFiles(config: LoadedConfig) {
  const filesystem = config.context.filesystem;

  const targets = await listTsconfigTargets(config);

  const synced = new Set(map(targets, ({ file }) => file));

  const declared = await listDeclaredTsconfigFiles(config);

  for (const file of declared) {
    if (!synced.has(file) && (await filesystem.exists(file))) {
      await filesystem.remove(file);
    }
  }

  for (const target of targets) {
    await writeTsconfig(config, target);
  }

  const current = new Set(map(targets, toCompilerOptionsPart));

  for (const part of await listGeneratedParts(config)) {
    if (endsWith(part, compilerOptionsPartSuffix) && !current.has(part)) {
      await writeGeneratedKeys(config, part, undefined);
    }
  }
}
