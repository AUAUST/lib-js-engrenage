import type { Lazy } from "#foundation/modules";
import type { AgentDispatcher } from "#metalbrain/runtimes/ports/AgentDispatcher.ts";
import type { RuntimeFiles } from "#metalbrain/runtimes/ports/RuntimeFiles.ts";
import type { RuntimeFrontmatter } from "#metalbrain/runtimes/ports/RuntimeFrontmatter.ts";
import type { EntryShape } from "#nexus/extensions";
import type { Directory } from "#types";

/**
 * An agent client a project contributes to the `agents.runtimes` slot: how to
 * name it in config, dispatch its agents and install its skills.
 */
export interface AgentRuntime extends EntryShape {
  /**
   * Agent name `agents.preferred` accepts; declare it in `Engrenage.AgentRuntimes`
   * to type it.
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
}

declare global {
  namespace Engrenage {
    interface Slots {
      "agents.runtimes": AgentRuntime;
    }

    interface AgentRuntimes {}
  }
}
