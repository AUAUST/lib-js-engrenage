import type { ModuleEntry } from "#nexus/extensions/types/ModuleEntry.ts";

/**
 * A package installed in a project.
 */
export interface InstalledPackage {
  /**
   * Root of the package, slash-terminated.
   */
  readonly root: URL;
  /**
   * The module the package exports at a subpath, without `./`; `undefined` when
   * it exports no file there.
   */
  locate(path: string): Promise<ModuleEntry | undefined>;
}
