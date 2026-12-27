import { readFile, realpath } from "node:fs/promises";
import { join, normalize } from "node:path";

import { looseObject, optional, record, string } from "valibot";

import { map } from "@auaust/toolkit/array";
import { toLowerCase } from "@auaust/toolkit/string";

import { packageJsonFile } from "#constants";
import { pathExists, resolve } from "#foundation/filesystem";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { findRegisteredRepository } from "#foundation/references";
import { readOriginRepository } from "#tools/git";
import { linkedOutput, rebuildCommand } from "#tools/pnpm/constants";
import { pointPackageExecutables } from "#tools/pnpm/operations/pointPackageExecutables.ts";
import { pointSymlink } from "#tools/pnpm/operations/pointSymlink.ts";
import { readLinks } from "#tools/pnpm/operations/readLinks.ts";
import { readPackageManifest } from "#tools/pnpm/operations/readPackageManifest.ts";
import { readPackageSymlink } from "#tools/pnpm/operations/readPackageSymlink.ts";
import { writeLinks } from "#tools/pnpm/operations/writeLinks.ts";
import { listExecutables } from "#tools/pnpm/utils/listExecutables.ts";
import { readInstalledTarget } from "#tools/pnpm/utils/readInstalledTarget.ts";
import type { PackageManifest } from "#tools/pnpm/types";
import type { Directory } from "#types";

const consumerSchema = looseObject({
  dependencies: optional(record(string(), string())),
  devDependencies: optional(record(string(), string())),
});

async function isDependency(root: Directory, name: string) {
  const path = join(root, packageJsonFile);

  const content = await readFile(path, "utf-8");

  const {
    dependencies,
    devDependencies,
  } = validate(consumerSchema, parseJson(content, path), path);

  return (
    dependencies?.[name] !== undefined || devDependencies?.[name] !== undefined
  );
}

async function requireBuild(checkout: Directory, manifest: PackageManifest) {
  const executables = map(listExecutables(manifest), ([, file]) => {
    return normalize(file);
  });

  for (const path of [linkedOutput, ...executables]) {
    if (!(await pathExists(join(checkout, path)))) {
      throw new Error(
        `The checkout ${checkout} has no built ${path}: run \`${rebuildCommand}\` in it`,
      );
    }
  }
}

/**
 * Repoints the installed package of the registered repository `short` and its
 * executables at its checkout in `directory` and records the link with the
 * installed package's target.
 *
 * @throws {Error} When `reference` is unregistered, the checkout's `origin` is
 * another repository, its package is no dependency of `root`, it lacks its build
 * or an executable its manifest declares, or its installed package is no symlink.
 */
export async function linkCheckout(
  {
    root,
    repositories,
  }: {
    root: Directory;
    repositories(): Promise<ReadonlyMap<string, string>>;
  },
  reference: string,
  directory: Directory,
): Promise<void> {
  const {
    short,
    repository,
  } = findRegisteredRepository(await repositories(), reference);

  const checkout = await realpath(resolve(root, directory));

  const origin = await readOriginRepository(checkout);

  if (toLowerCase(origin) !== toLowerCase(repository)) {
    throw new Error(
      `The checkout ${checkout} has ${origin === undefined ? "no GitHub `origin`" : `origin ${origin}`}, not ${repository}`,
    );
  }

  const manifest = await readPackageManifest(checkout);

  const { name } = manifest;

  if (!(await isDependency(root, name))) {
    throw new Error(
      `${name} is in neither dependencies nor devDependencies of ${join(root, packageJsonFile)}`,
    );
  }

  await requireBuild(checkout, manifest);

  const { path, target, resolved } = await readPackageSymlink(root, name);

  if (target === undefined) {
    throw new Error(
      `${path} is no symlink: run \`pnpm install\` before linking`,
    );
  }

  const links = await readLinks(root);

  const installed = readInstalledTarget({ target, resolved }, links[short]);

  await pointSymlink(path, checkout, "dir");

  await pointPackageExecutables(root, manifest);

  await writeLinks(root, {
    ...links,
    [short]: {
      package: name,
      directory: checkout,
      installed,
    },
  });
}
