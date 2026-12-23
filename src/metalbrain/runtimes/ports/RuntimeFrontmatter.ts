import type {
  AgentEntry,
  GeneratedFrontmatter,
} from "#metalbrain/instructions";
import type { HookRoots } from "#metalbrain/runtimes/types";

/**
 * How a runtime writes the settings of the skills and agents it installs.
 */
export interface RuntimeFrontmatter {
  /**
   * The frontmatter of a skill's file.
   */
  skill(skill: {
    readonly name: string;
    readonly description: string;
    readonly invocation: "explicit" | "implicit";
  }): GeneratedFrontmatter;
  /**
   * The frontmatter of an agent's file, whose hook commands find the project
   * through `roots`.
   */
  agent(agent: AgentEntry, roots: HookRoots): GeneratedFrontmatter;
}
