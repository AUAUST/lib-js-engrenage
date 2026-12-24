import { realpath } from "node:fs/promises";
import { pathToFileURL } from "node:url";

import { get } from "@auaust/toolkit/object";

import { packageJsonFile } from "#constants";
import { findInstalledManifest } from "#foundation/data/operations/findInstalledManifest.ts";
import { resolve } from "#foundation/filesystem";
import { describeThrown } from "#foundation/thrown";
import type { InstalledPackage } from "#foundation/data/types";
import type { Directory, PackageName } from "#types";

/**
 * The package `name` as the project at `root` resolves it, symlinks
 * followed, `source` being the config naming it in errors; `undefined` when
 * it is not installed.
 */
export async function findInstalledPackage(
  name: PackageName,
  { root, source }: { root: Directory; source: string },
): Promise<InstalledPackage | undefined> {
  const manifest = findInstalledManifest(root, name);

  if (manifest === undefined) {
    return;
  }

  const { resolveModulePath } = await import("exsolve");

  const project = pathToFileURL(resolve(root, packageJsonFile));

  function locate(path: string): ReturnType<InstalledPackage["locate"]> {
    const specifier = `${name}/${path}`;

    const file = resolveModulePath(specifier, {
      from: project,
      try: true,
      cache: false,
    });

    if (file !== undefined) {
      return {
        package: name,
        specifier,
        async load() {
          try {
            const loaded: unknown = await import(pathToFileURL(file).href);

            return get(loaded, "default");
          } catch (cause) {
            throw new Error(
              `Cannot load ${specifier}, which ${source} lists: ${describeThrown(cause)}`,
              { cause },
            );
          }
        },
      };
    }
  }

  return {
    root: new URL(".", pathToFileURL(await realpath(manifest))),
    locate,
  };
}
