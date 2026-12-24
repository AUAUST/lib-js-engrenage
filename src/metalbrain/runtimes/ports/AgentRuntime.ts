import type { Lazy } from "#foundation/modules";
import type { AgentDispatcher } from "#metalbrain/runtimes/ports/AgentDispatcher.ts";
import type { RuntimeFiles } from "#metalbrain/runtimes/ports/RuntimeFiles.ts";
import type { RuntimeFrontmatter } from "#metalbrain/runtimes/ports/RuntimeFrontmatter.ts";
import type { RuntimeSettingsCheck } from "#metalbrain/runtimes/ports/RuntimeSettingsCheck.ts";
import type { RuntimeVariables } from "#metalbrain/runtimes/types";
import type { EntryShape } from "#nexus/extensions";
import type { Directory, File } from "#types";

/**
 * An agent client a project contributes to the `agents.runtimes` slot: how to
 * name it in config, dispatch its agents and install its skills.
 */
export interface AgentRuntime extends EntryShape {
  /**
   * Agent name `agents.preferred` accepts; declare it in
   * `Metalbrain.AgentRuntimes` to type it.
   */
  readonly name: string;
  /**
   * Display name in messages about the runtime, `name` when absent.
   */
  readonly title?: string;
  /**
   * Runs the runtime's agents headless; without it, `agents dispatch`
   * refuses the runtime.
   */
  readonly dispatcher?: Lazy<AgentDispatcher>;
  /**
   * Directory holding one directory per installed skill; without it, the
   * runtime gets no skills.
   */
  readonly skills?: Directory;
  /**
   * Directory of agent files, `<name>.md` each; without it or `frontmatter`,
   * the runtime gets no agents. A body shared with a skill renders with the
   * paths of `skills`.
   */
  readonly agents?: Directory;
  /**
   * Frontmatter of the runtime's skill and agent files; without it, a skill's
   * holds its name and description.
   */
  readonly frontmatter?: Lazy<RuntimeFrontmatter>;
  /**
   * The instruction files the runtime loads by itself; without it, no load
   * plan covers the runtime.
   */
  readonly files?: Lazy<RuntimeFiles>;
  /**
   * Instructions file the runtime reads first, which `agents check` requires
   * beside `AGENTS.md`.
   */
  readonly instructions?: File;
  /**
   * Checks the runtime's settings; without it, `agents check` reports
   * nothing on them.
   */
  readonly settings?: Lazy<RuntimeSettingsCheck>;
  /**
   * Variables the runtime's client sets; without one, the hooks, stats or headless
   * runs reading it treat the client as setting none.
   */
  readonly variables?: RuntimeVariables;
}
