import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { PackageJson } from "#project/package/index.ts";

export interface DefineContext {
  packageJson: PackageJson;
  filesystem: Filesystem;
}
