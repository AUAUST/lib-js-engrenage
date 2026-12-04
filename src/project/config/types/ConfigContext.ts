import type { MatchedWorkspace } from "#batiment/context/index.ts";
import type { Registry } from "#foundation/extensions/index.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { Reporter, ReportingContext } from "#nexus/reports/index.ts";
import type { ConfigResolver } from "#project/config/types/ConfigResolver.ts";
import type { Extension } from "#project/config/types/Extension.ts";
import type { LoadedConfig } from "#project/config/types/LoadedConfig.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

export interface ConfigContext extends ReportingContext {
  readonly root: Directory;
  /**
   * The root-relative directory of the scope the config resolves, `.` for
   * the project's root.
   */
  readonly scopeDir: Directory;
  readonly filesystem: Filesystem;
  readonly configFile: File | undefined;
  readonly registry: Registry<Extension, ConfigResolver>;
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
