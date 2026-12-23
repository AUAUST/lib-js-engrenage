import type { Globs } from "#types";

/**
 * What agents working in some directories should know of them, which a rule
 * generator asks sync to write as a rule file.
 */
export interface DirectoryDescription {
  /**
   * Path of the rule file in the rules directory, without `.md`: the generator's
   * name or a path below it.
   */
  readonly name: string;
  /**
   * Globs of the directories described, written as the rule's `paths` frontmatter.
   */
  readonly paths: Globs;
  /**
   * The finished Markdown body, holding no block directive: the file is an
   * instruction file, in which sync fills references and refuses other directives.
   */
  readonly text: string;
}
