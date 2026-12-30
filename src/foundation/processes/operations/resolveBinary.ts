import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname } from "node:path";

import { parse, record, string, union } from "valibot";

import { isString } from "@auaust/toolkit";
import { hasErrorCode } from "@auaust/toolkit/error";

import { packageJsonFile } from "#constants";
import { resolve } from "#foundation/filesystem";
import { readJsonValue } from "#foundation/json";
import type { Directory, File, KnownPackageName } from "#types";

const binSchema = union([string(), record(string(), string())]);

// @debt `createRequire().resolve` walks node_modules synchronously; Node has no promise-based module resolution
function resolveManifest(root: Directory, packageName: KnownPackageName): File {
  const require = createRequire(resolve(root, packageJsonFile));

  try {
    return require.resolve(`${packageName}/${packageJsonFile}`);
  } catch (error) {
    if (!hasErrorCode(error, "MODULE_NOT_FOUND")) {
      throw error;
    }

    throw new Error(`Install ${packageName} in ${root} to run it`, {
      cause: error,
    });
  }
}

export async function resolveBinary(
  root: Directory,
  packageName: KnownPackageName,
  binary: string,
): Promise<File> {
  const manifestPath = resolveManifest(root, packageName);

  const bin = readJsonValue(
    await readFile(manifestPath, "utf-8"),
    manifestPath,
    ["bin"],
  );

  const paths = bin === undefined ? undefined : parse(binSchema, bin);

  const path = isString(paths) ? paths : paths?.[binary];

  if (path === undefined) {
    throw new Error(`${manifestPath} declares no "${binary}" binary`);
  }

  return resolve(dirname(manifestPath), path);
}
