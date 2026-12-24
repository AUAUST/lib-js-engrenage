import type {
  DirectoryDescription,
  GeneratedRule,
} from "#metalbrain/instructions";
import type { Directory } from "#types";

/**
 * A host's generator of rules and directory descriptions.
 */
export interface HostRuleGenerator {
  /**
   * What messages call the generator.
   */
  readonly name: string;
  /**
   * The package contributing it, the host itself without one.
   */
  readonly package?: string | undefined;
  /**
   * What it generates, given the `directory` holding the project's rules.
   */
  generate(
    directory: Directory,
  ): Promise<readonly (DirectoryDescription | GeneratedRule)[]>;
}
