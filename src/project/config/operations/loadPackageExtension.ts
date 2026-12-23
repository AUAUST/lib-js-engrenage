import { pathToFileURL } from "node:url";

import { get } from "@auaust/toolkit/object";

import { packageJsonFile } from "#constants";
import { findInstalledManifest } from "#foundation/data";
import { resolve } from "#foundation/filesystem";
import { describeThrown } from "#foundation/thrown";
import { loadPackageContributions } from "#nexus/extensions";
import type { Extension } from "#project/config/types";
import type { Directory, PackageName } from "#types";

/**
 * The extension standing for the package `name` a project lists: its name and
 * root, and the entries it states for the slots `extensions` open to packages.
 *
 * @throws {Error} The project at `root` does not resolve the package, or the
 * package states nothing a slot reads or an invalid payload.
 */
export async function loadPackageExtension(
  name: PackageName,
  {
    root,
    source,
    extensions,
  }: {
    root: Directory;
    /**
     * The config listing the package, named in errors.
     */
    source: string;
    extensions: readonly Extension[];
  },
): Promise<Extension> {
  const manifest = findInstalledManifest(root, name);

  if (manifest === undefined) {
    throw new Error(
      `Package "${name}", listed in the extensions of ${source}, is not installed`,
    );
  }

  const { resolveModulePath } = await import("exsolve");

  const project = pathToFileURL(resolve(root, packageJsonFile));

  async function load(path: string) {
    const specifier = `${name}/${path}`;

    const file = resolveModulePath(specifier, {
      from: project,
      try: true,
      cache: false,
    });

    if (file === undefined) {
      return;
    }

    try {
      const loaded: unknown = await import(pathToFileURL(file).href);

      return { payload: get(loaded, "default") };
    } catch (cause) {
      throw new Error(
        `Cannot load ${specifier}, which ${source} lists: ${describeThrown(cause)}`,
        { cause },
      );
    }
  }

  return {
    name,
    root: new URL(".", pathToFileURL(manifest)),
    contributes: await loadPackageContributions(name, {
      extensions,
      slotKind: "slots",
      load,
    }),
  };
}
