import { findPackageJSON } from "node:module";
import { pathToFileURL } from "node:url";

import { isError } from "@auaust/toolkit/error";
import { get } from "@auaust/toolkit/object";

import { packageJsonFile } from "#constants";
import { resolve } from "#foundation/filesystem";
import { describeThrown } from "#foundation/thrown";
import { loadPackageContributions } from "#nexus/extensions";
import type { Extension } from "#project/config/types";
import type { Directory, File, PackageName } from "#types";

// @debt restates `resolveInstalledPackage` of `tools/changesets`, which sits above `project/config`; a lower domain should own locating a project's installed package
function findManifest(project: URL, name: PackageName): File | undefined {
  try {
    return findPackageJSON(name, project);
  } catch (error) {
    if (isError(error) && get(error, "code") === "ERR_MODULE_NOT_FOUND") {
      return;
    }

    throw error;
  }
}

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
  const project = pathToFileURL(resolve(root, packageJsonFile));

  const manifest = findManifest(project, name);

  if (manifest === undefined) {
    throw new Error(
      `Package "${name}", listed in the extensions of ${source}, is not installed`,
    );
  }

  const { resolveModulePath } = await import("exsolve");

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
