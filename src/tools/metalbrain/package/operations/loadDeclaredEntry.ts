import type {
  createDisclosurePolicy,
  loadHostedSource,
} from "@auaust/metalbrain/commands";

import { metalbrain, packageJsonFile } from "#constants";
import { findInstalledPackage } from "#foundation/data";
import { resolve } from "#foundation/filesystem";
import { MissingMetalbrainError } from "#tools/metalbrain/package/errors/MissingMetalbrainError.ts";
import type { Directory } from "#types";

/**
 * What engrenage uses of the entries the package alone provides.
 */
interface Entries {
  readonly commands: {
    readonly createDisclosurePolicy: typeof createDisclosurePolicy;
    readonly loadHostedSource: typeof loadHostedSource;
  };
}

/**
 * The entry at `path` of the metalbrain package the project at `root` declares.
 *
 * @throws {Error} The package is not installed or lacks the entry.
 */
export async function loadDeclaredEntry<Path extends keyof Entries>(
  root: Directory,
  path: Path,
): Promise<Entries[Path]>;
export async function loadDeclaredEntry(
  root: Directory,
  path: string,
): Promise<unknown>;
export async function loadDeclaredEntry(
  root: Directory,
  path: string,
): Promise<unknown> {
  const source = resolve(root, packageJsonFile);

  const installed = await findInstalledPackage(metalbrain, {
    root,
    source,
    selfReference: false,
  });

  if (installed === undefined) {
    throw new MissingMetalbrainError(source);
  }

  const entry = await installed.locate(path);

  if (entry === undefined) {
    throw new Error(
      `${metalbrain}, which ${source} declares, exports no \`${path}\`: upgrade it with @auaust/engrenage`,
    );
  }

  return entry.loadModule();
}
