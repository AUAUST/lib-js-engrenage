import type { Reporter } from "@auaust/extendo/reports";
import type { Registry } from "@auaust/nexus/extensions";

import type { MatchedWorkspace } from "#batiment/context";
import type { LanguageRegistry } from "#batiment/languages";
import type { Filesystem } from "#foundation/filesystem";
import type { FindingReporter } from "#foundation/options";
import type { ReadFiles } from "#project/config/apis";
import type { ConfigFinding } from "#project/config/types/ConfigFinding.ts";
import type { ConfigResolver } from "#project/config/types/ConfigResolver.ts";
import type { Extension } from "#project/config/types/Extension.ts";
import type { LoadedConfig } from "#project/config/types/LoadedConfig.ts";
import type { Directory, File } from "#types";

export interface ConfigContext {
  readonly reporter: Reporter;
  readonly root: Directory;
  /**
   * The root-relative directory of the scope the config resolves, `.` for
   * the project's root.
   */
  readonly scopeDir: Directory;
  readonly filesystem: Filesystem;
  /**
   * The files read from disk for the config, across its workspaces, never the
   * modules its config file imports.
   */
  readonly readFiles: ReadFiles;
  readonly configFile: File | undefined;
  readonly registry: Registry<Extension, ConfigResolver>;
  /**
   * The languages of the batiment language extensions the registered extensions
   * reference, active or not.
   */
  readonly languages: LanguageRegistry;
  /**
   * Every finding on the extensions, languages and options, across workspaces
   * and each `copy`; later resolutions may add some.
   */
  findings(): readonly ConfigFinding[];
  /**
   * Adds to `findings` one on an option, that fails no resolution.
   */
  readonly report: FindingReporter;
  path(...paths: string[]): string;
  /**
   * A fresh load of the project's root config, reporting through `reporter`.
   */
  copy(options?: { reporter?: Reporter }): LoadedConfig;
  /**
   * Resolver of a workspace discovery matched, created once per load from its
   * facts, so discovery resolves it before ending.
   *
   * @throws When its glob entry or `.workspace.json` sets a project-only
   * or unknown key.
   */
  workspace(workspace: MatchedWorkspace): Promise<LoadedConfig>;
  /**
   * Config of the root-relative scope `dir` after discovery: the root's for `.`,
   * else its workspace's resolver.
   *
   * @throws When no workspace lies at `dir`, or discovery fails.
   */
  scope(dir: Directory): Promise<LoadedConfig>;
}
