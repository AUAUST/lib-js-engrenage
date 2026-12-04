import type { Filesystem } from "#foundation/filesystem";
import type { PackageJson } from "#project/package";

export interface DefineContext {
  packageJson: PackageJson;
  filesystem: Filesystem;
}
