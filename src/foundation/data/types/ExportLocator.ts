import type { File, PackageName } from "#types";

/**
 * Answers the absolute path of the module to load in place of the one package
 * `name` exports at `path`, without `./`; `undefined` keeps the package's.
 */
export type ExportLocator = (
  name: PackageName,
  path: string,
) => File | undefined | Promise<File | undefined>;
