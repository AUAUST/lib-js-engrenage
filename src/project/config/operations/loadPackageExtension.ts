import { pathToFileURL } from "node:url";

import { map } from "@auaust/toolkit/array";
import { get } from "@auaust/toolkit/object";

import { packageJsonFile } from "#constants";
import { findInstalledManifest } from "#foundation/data";
import { resolve } from "#foundation/filesystem";
import { describeThrown } from "#foundation/thrown";
import { loadPackageContributions, type ModuleEntry } from "#nexus/extensions";
import { packageNamePattern } from "#project/config/constants";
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
    statement,
  }: {
    root: Directory;
    /**
     * The config listing the package, named in errors.
     */
    source: string;
    extensions: readonly Extension[];
    /**
     * Where the config states what it takes of the package, if it does.
     */
    statement: string | undefined;
  },
): Promise<Extension> {
  const manifest = packageNamePattern.test(name)
    ? findInstalledManifest(root, name)
    : undefined;

  if (manifest === undefined) {
    const names = map(extensions, (extension) => extension.name);

    throw new Error(
      statement === undefined
        ? `Package "${name}", listed in the extensions of ${source}, is not installed`
        : `${statement} in ${source} names neither a registered extension nor an installed package; registered extensions: ${names.join(", ")}`,
    );
  }

  const { resolveModulePath } = await import("exsolve");

  const project = pathToFileURL(resolve(root, packageJsonFile));

  function locate(path: string): ModuleEntry | undefined {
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
    name,
    root: new URL(".", pathToFileURL(manifest)),
    contributes: await loadPackageContributions(name, {
      extensions,
      slotKind: "slots",
      locate,
    }),
  };
}
