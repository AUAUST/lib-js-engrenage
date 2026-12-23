import type { Accessors } from "#foundation/accessors";
import type { DevEngine } from "#project/package/types/DevEngine.ts";
import type { PackageType } from "#project/package/types/PackageType.ts";
import type { Person } from "#project/package/types/Person.ts";
import type { PublishAccess } from "#project/package/types/PublishAccess.ts";
import type { SubpathImports } from "#project/package/types/SubpathImports.ts";
import type { File, Globs, PackageName, PackageNames } from "#types";

/**
 * The project's package manifest, each field validated on first access and failing
 * when invalid; a field read directly also fails when missing, its `optional`
 * counterpart reading `undefined` instead.
 */
export type PackageJson = Accessors<{
  manifest: Record<string, unknown> | undefined;
  name: PackageName | undefined;
  version: string | undefined;
  private: boolean | undefined;
  description: string | undefined;
  keywords: readonly string[] | undefined;
  homepage: string | undefined;
  bugs:
    | string
    | { url?: string | undefined; email?: string | undefined }
    | undefined;
  repository: string | { url: string } | undefined;
  license: string | undefined;
  author: string | Person | undefined;
  contributors: readonly (string | Person)[] | undefined;
  type: PackageType | undefined;
  bin: File | Partial<Record<string, File>> | undefined;
  scripts: Partial<Record<string, string>> | undefined;
  exports:
    string | readonly unknown[] | Readonly<Record<string, unknown>> | undefined;
  imports: SubpathImports | undefined;
  main: File | undefined;
  module: File | undefined;
  types: File | undefined;
  files: Globs | undefined;
  workspaces: Globs | undefined;
  /**
   * Names `dependencies`, `devDependencies`, `optionalDependencies` and
   * `peerDependencies` declare.
   */
  dependencies: PackageNames | undefined;
  /**
   * Those of `dependencies` installed with the package: all but its
   * `devDependencies`.
   */
  installedDependencies: PackageNames | undefined;
  inlinedDependencies: PackageNames | undefined;
  sideEffects: boolean | Globs | undefined;
  packageManager: string | undefined;
  engines: Partial<Record<string, string>> | undefined;
  devEngines:
    | {
        packageManager?: DevEngine | readonly DevEngine[] | undefined;
      }
    | undefined;
  publishConfig:
    | {
        access?: PublishAccess | undefined;
        provenance?: boolean | undefined;
      }
    | undefined;
}>;
