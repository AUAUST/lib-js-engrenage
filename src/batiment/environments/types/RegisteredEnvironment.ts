import type { EnvironmentExecution } from "#batiment/environments/ports/EnvironmentExecution.ts";
import type { EnvironmentPreset } from "#batiment/environments/ports/EnvironmentPreset.ts";
import type { EnvironmentRegistration } from "#batiment/environments/types/EnvironmentRegistration.ts";
import type { LanguageSelection } from "#batiment/environments/types/LanguageSelection.ts";
import type { Directories } from "#types/Directories.ts";
import type { Directory } from "#types/Directory.ts";
import type { Globs } from "#types/Globs.ts";

export interface RegisteredEnvironment {
  /**
   * The directory of the scope registering the environment, `.` for the root.
   */
  readonly scope: Directory;
  readonly registration: EnvironmentRegistration;
  /**
   * The preset the registration names.
   */
  readonly preset: EnvironmentPreset;
  /**
   * The languages the environment selects: its registration's, else its
   * preset's, each a selection.
   */
  readonly languages: readonly LanguageSelection[];
  /**
   * How the environment executes: each of its registration's execution fields,
   * else its preset's.
   */
  readonly execution: EnvironmentExecution;
  /**
   * Whether the environment runs through a bundler pass: its registration's,
   * else its preset's; unset when neither states it.
   */
  readonly bundled?: boolean;
  /**
   * The registration's directories but the scope root, which places only its
   * `files`, relative to the project root.
   */
  readonly dirs: Directories;
  /**
   * The registration's file globs, relative to the project root.
   */
  readonly files: Globs;
}
