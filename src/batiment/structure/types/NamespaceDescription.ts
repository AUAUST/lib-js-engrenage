import type { Globs } from "#types";

/**
 * A finished text describing the namespaces whose files `paths` matches.
 */
export interface NamespaceDescription {
  readonly name: string;
  readonly paths: Globs;
  /**
   * The description, in Markdown.
   */
  readonly text: string;
}
