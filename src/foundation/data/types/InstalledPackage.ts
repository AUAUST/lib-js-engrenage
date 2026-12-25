import type { Lazy } from "#foundation/modules";

interface PackageModule extends Lazy<unknown> {
  /**
   * Name of the package.
   */
  readonly package: string;
  /**
   * Specifier the project imports the module by.
   */
  readonly specifier: string;
  /**
   * Loads all the module exports, `load` its default export alone.
   */
  loadModule(): Promise<unknown>;
}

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
  locate(path: string): Promise<PackageModule | undefined>;
}
