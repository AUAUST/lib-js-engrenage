import type { EnvironmentPreset } from "#batiment/environments/ports";
import type { EnvironmentRegistration } from "#batiment/environments/types/EnvironmentRegistration.ts";
import type { LanguageSelection } from "#batiment/environments/types/LanguageSelection.ts";
import type { Directories, Directory, Globs } from "#types";

/**
 * A registration paired with the preset it names, both as the host declared
 * them, its own fields included.
 */
export interface RegisteredEnvironment<
  Preset extends EnvironmentPreset = EnvironmentPreset,
  Registration extends EnvironmentRegistration = EnvironmentRegistration,
> {
  /**
   * The directory of the scope registering the environment, `.` for the root.
   */
  readonly scope: Directory;
  readonly registration: Registration;
  /**
   * The preset the registration names.
   */
  readonly preset: Preset;
  /**
   * The languages the environment selects: its registration's, else its
   * preset's, each a selection.
   */
  readonly languages: readonly LanguageSelection[];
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
