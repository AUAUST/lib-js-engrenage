import type { File } from "#types";

/**
 * A package as the project resolves it: its manifest, its version and the
 * changelog beside its manifest.
 */
export interface InstalledPackage {
  readonly name: string;
  readonly manifest: File;
  readonly version: string;
  readonly changelog: File;
}
