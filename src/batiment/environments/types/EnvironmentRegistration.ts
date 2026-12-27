import type { OptionOrigin } from "@auaust/nexus/options";

import type { LanguageChoice } from "#batiment/environments/types/LanguageChoice.ts";
import type { OptionSource } from "#batiment/report";
import type { Directories, Globs } from "#types";

export interface EnvironmentRegistration {
  readonly name: string;
  /**
   * Names the environment preset the registration tunes.
   */
  readonly preset: string;
  /**
   * The languages the environment selects instead of its preset's.
   */
  readonly languages?: readonly LanguageChoice[];
  /**
   * The directories the environment is placed on, each covering its subtree, a
   * glob placing it on each directory it matches.
   */
  readonly dirs: Directories;
  /**
   * The option setting `dirs`.
   */
  readonly dirsSource?: OptionSource;
  /**
   * The source of each of `dirs`; a directory without one yields silently to an
   * `.environment.json`, as from a default layer.
   */
  readonly dirOrigins?: Readonly<Record<string, OptionOrigin>>;
  /**
   * Globs, matched at the scope root, of the files the environment is placed on.
   */
  readonly files: Globs;
}
