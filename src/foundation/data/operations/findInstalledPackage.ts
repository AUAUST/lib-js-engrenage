import { readFile, realpath } from "node:fs/promises";
import { pathToFileURL } from "node:url";

import { isString } from "@auaust/toolkit";
import { get } from "@auaust/toolkit/object";

import { findInstalledManifest } from "#foundation/data/operations/findInstalledManifest.ts";
import { createResolutionBase } from "#foundation/data/utils/createResolutionBase.ts";
import { parseJson } from "#foundation/json";
import { describeThrown } from "#foundation/thrown";
import type { ExportLocator, InstalledPackage } from "#foundation/data/types";
import type { Directory, PackageName } from "#types";

/**
 * The package `name` as the project at `root` resolves it, symlinks followed,
 * `source` being the config naming it in errors; `undefined` when it is not
 * installed. `locateExport` answers the module to load in place of the one the
 * package exports at a path; `selfReference` is that of `findInstalledManifest`.
 */
export async function findInstalledPackage(
  name: PackageName,
  {
    root,
    source,
    locateExport,
    selfReference,
  }: {
    root: Directory;
    source: string;
    locateExport?: ExportLocator | undefined;
    selfReference?: boolean | undefined;
  },
): Promise<InstalledPackage | undefined> {
  const manifest = findInstalledManifest(root, name, { selfReference });

  if (manifest === undefined) {
    return;
  }

  const { resolveModulePath } = await import("exsolve");

  const project = createResolutionBase(root, selfReference);

  async function locate(path: string): ReturnType<InstalledPackage["locate"]> {
    const specifier = `${name}/${path}`;

    const file = (
      (await locateExport?.(name, path)) ??
      resolveModulePath(specifier, {
        from: project,
        try: true,
        cache: false,
      })
    );

    if (file === undefined) {
      return;
    }

    const url = pathToFileURL(file).href;

    async function loadModule(): Promise<unknown> {
      try {
        return await import(url);
      } catch (cause) {
        throw new Error(
          `Cannot load ${specifier}, which ${source} lists: ${describeThrown(cause)}`,
          { cause },
        );
      }
    }

    return {
      package: name,
      specifier,
      loadModule,
      async load() {
        return get(await loadModule(), "default");
      },
    };
  }

  const version = get(
    parseJson(await readFile(manifest, "utf-8"), manifest),
    "version",
  );

  return {
    version: isString(version) ? version : "0.0.0",
    root: new URL(".", pathToFileURL(await realpath(manifest))),
    locate,
  };
}
