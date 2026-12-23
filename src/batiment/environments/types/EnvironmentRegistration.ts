import type { EnvironmentExecution } from "#batiment/environments/ports";
import type { LanguageChoice } from "#batiment/environments/types/LanguageChoice.ts";
import type { OptionSource } from "#batiment/report";
import type { ValueOrigin } from "#foundation/options";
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
   * The execution fields the environment sets instead of its preset's.
   */
  readonly execution?: EnvironmentExecution;
  /**
   * Whether the environment runs through a bundler pass, instead of its preset's.
   */
  readonly bundled?: boolean;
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
  readonly dirOrigins?: Readonly<Record<string, ValueOrigin>>;
  /**
   * Globs, matched at the scope root, of the files the environment is placed on.
   */
  readonly files: Globs;
}
