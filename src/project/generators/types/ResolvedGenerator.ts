import type { Directory, Globs } from "#types";

export interface ResolvedGenerator {
  readonly name: string;
  readonly command: string;
  /**
   * The root-relative directory of the scope declaring the generator, where
   * its command runs.
   */
  readonly dir: Directory;
  /**
   * Root-relative globs of the files the generator reads.
   */
  readonly inputs: Globs;
  /**
   * Whether it also reads dependencies, which the files of the
   * `generators.dependencies` slot record.
   */
  readonly readsDependencies: boolean;
  /**
   * Root-relative globs of the files the generator writes.
   */
  readonly outputs: Globs;
}
