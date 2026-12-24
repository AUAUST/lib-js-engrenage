// @debt a domain named like the `data` environment it resolves files of; `foundation/filesystem` or a `package`-named domain would read less ambiguously
// @barrel operations
export { findInstalledManifest } from "#foundation/data/operations/findInstalledManifest.ts";
export { findInstalledPackage } from "#foundation/data/operations/findInstalledPackage.ts";
export { listDataFiles } from "#foundation/data/operations/listDataFiles.ts";
export { readDataFile } from "#foundation/data/operations/readDataFile.ts";
export { resolveDataFile } from "#foundation/data/operations/resolveDataFile.ts";
export { resolvePackageRoot } from "#foundation/data/operations/resolvePackageRoot.ts";
// @end

// @barrel types
export type * from "#foundation/data/types";
// @end
