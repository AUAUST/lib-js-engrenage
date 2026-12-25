import { dirname, sep } from "node:path";

import { looseObject, record, string, union } from "valibot";

import { isString } from "@auaust/toolkit/string";

import { metalbrain, packageJsonFile } from "#constants";
import { findInstalledManifest } from "#foundation/data";
import { pathExists, readTextFile, resolve } from "#foundation/filesystem";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { gitDirectory } from "#tools/git/constants";
import { MissingMetalbrainError } from "#tools/metalbrain/package/errors/MissingMetalbrainError.ts";
import { declaresMetalbrain } from "#tools/metalbrain/package/operations/declaresMetalbrain.ts";
import type { Directory, File } from "#types";

const programName = "metalbrain";

const manifestSchema = looseObject({
  bin: union([string(), record(string(), string())]),
});

function isDependency(directory: Directory): boolean {
  return directory.split(sep).includes("node_modules");
}

async function findDeclaringRoot(
  start: Directory,
): Promise<Directory | undefined> {
  if (!isDependency(start) && (await declaresMetalbrain(start))) {
    return start;
  }

  const parent = dirname(start);

  if (parent === start || (await pathExists(resolve(start, gitDirectory)))) {
    return;
  }

  return findDeclaringRoot(parent);
}

/**
 * The program of metalbrain's own package, when a `package.json` from `start`, an
 * absolute path, up to the Git root declares it, those of installed dependencies
 * aside; `undefined` when none does. Loads no module of engrenage's copy.
 *
 * @throws {Error} The package is declared but not installed, or has no program.
 */
export async function locateDeclaredProgram(
  start: Directory,
): Promise<File | undefined> {
  const root = await findDeclaringRoot(start);

  if (root === undefined) {
    return;
  }

  const manifest = findInstalledManifest(root, metalbrain, {
    selfReference: false,
  });

  const content = manifest && (await readTextFile(manifest));

  if (manifest === undefined || content === undefined) {
    throw new MissingMetalbrainError(resolve(root, packageJsonFile));
  }

  const {
    bin,
  } = validate(manifestSchema, parseJson(content, manifest), manifest);

  const program = isString(bin) ? bin : bin[programName];

  if (program === undefined) {
    throw new Error(`${manifest} states no \`${programName}\` program`);
  }

  return resolve(dirname(manifest), program);
}
